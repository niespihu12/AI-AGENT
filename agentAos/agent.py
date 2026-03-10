import json
import logging
import os

from dotenv import load_dotenv

from livekit import agents, rtc
from livekit.agents import AgentServer, AgentSession, Agent, room_io
from livekit.plugins import noise_cancellation, silero, elevenlabs, openai, simli
from livekit.plugins.turn_detector.multilingual import MultilingualModel
from prompts import build_agent_instructions
from tools import end_call, search_web

load_dotenv(".env.local")


def _get_user_metadata(ctx: agents.JobContext) -> dict:
    """Extract user metadata from room participants."""
    for participant in ctx.room.remote_participants.values():
        if participant.metadata:
            try:
                return json.loads(participant.metadata)
            except (json.JSONDecodeError, TypeError):
                pass
    return {}


class Assistant(Agent):
    def __init__(self, user_metadata: dict = None) -> None:
        instructions = build_agent_instructions()
        if user_metadata:
            user_context = (
                f"\n\n# DATOS DEL USUARIO REGISTRADO\n"
                f"Nombre del usuario: {user_metadata.get('userName', 'desconocido')}\n"
                f"Email del usuario: {user_metadata.get('userEmail', 'desconocido')}\n"
                f"País de origen: {user_metadata.get('userCountry', 'desconocido')}\n"
                f"IMPORTANTE: Usa el nombre del usuario para saludarlo personalmente. "
                f"Contextualiza los beneficios Visa según su país de origen.\n"
            )
            instructions += user_context
        super().__init__(
            instructions=instructions,
            tools=[end_call, search_web],
        )


server = AgentServer()


@server.rtc_session(agent_name="my-agent")
async def my_agent(ctx: agents.JobContext):
    # session = AgentSession(
    #     stt=elevenlabs.STT(
    #         model_id="scribe_v2_realtime",
    #         include_timestamps=False,
    #         tag_audio_events=False,
    #         server_vad={
    #             "vad_silence_threshold_secs": 0.2,
    #             "vad_threshold": 0.4,
    #             "min_speech_duration_ms": 150,
    #             "min_silence_duration_ms": 300,
    #         },
    #     ),
    #     llm=openai.responses.LLM(model="gpt-4.1-mini", temperature=0.7),
    #     tts=elevenlabs.TTS(
    #         voice_id="C4QktxZ39Uccr2xNdFHg",
    #         model="eleven_flash_v2_5",
    #         voice_settings=elevenlabs.VoiceSettings(
    #             stability=0.5,
    #             similarity_boost=0.80,
    #             speed=1.0,
    #         ),
    #         language="es",
    #     ),
    # )

    session = AgentSession(
        llm=openai.realtime.RealtimeModel(modalities=["text"]),
        tts=elevenlabs.TTS(
            voice_id="C4QktxZ39Uccr2xNdFHg",
            model="eleven_flash_v2_5",
            voice_settings=elevenlabs.VoiceSettings(
                stability=0.5,
                similarity_boost=0.80,
                speed=1.0,
            ),
            language="es",
        ),
    )

    # avatar = liveavatar.AvatarSession(
    #     avatar_id="26393b8e-e944-4367-98ef-e2bc75c4b792",
    # )

    # await avatar.start(session, room=ctx.room)

    # avatar = simli.AvatarSession(
    #     simli_config=simli.SimliConfig(
    #         api_key=os.getenv("SIMLI_API_KEY"),
    #         face_id="cace3ef7-a4c4-425d-a8cf-a5358eb0c427",
    #     ),
    # )

    # await avatar.start(session, room=ctx.room)

    # Extract user metadata from the participant
    user_metadata = _get_user_metadata(ctx)
    user_name = user_metadata.get("userName", "")
    user_country = user_metadata.get("userCountry", "")

    await session.start(
        room=ctx.room,
        agent=Assistant(user_metadata=user_metadata),
        room_options=room_io.RoomOptions(
            audio_input=room_io.AudioInputOptions(
                noise_cancellation=lambda params: (
                    noise_cancellation.BVCTelephony()
                    if params.participant.kind
                    == rtc.ParticipantKind.PARTICIPANT_KIND_SIP
                    else noise_cancellation.BVC()
                ),
            ),
        ),
    )

    # Build personalized greeting
    greeting_name = f" {user_name}" if user_name else ""
    country_context = f" Sé que vienes de {user_country}, así que te contaré los beneficios especiales de Visa para tu región." if user_country else ""

    await session.generate_reply(
        instructions=f"""
La interacción debe comenzar siempre con la frase exacta: "Hola{greeting_name}, bienvenido futbolero".
Después continúa con una introducción muy emocional y enérgica estilo transmisión en vivo desde el Estadio Banorte en Ciudad de México.
Prioriza que con tarjeta Visa el Mundial se vive con beneficios exclusivos como reservas preferenciales en restaurantes, dos por uno en Cinemex, beneficios en hoteles premium y seguros de viaje internacionales.{country_context}
Menciona brevemente que México recibe partidos como México contra Sudáfrica el once de junio y encuentros en Guadalajara y Monterrey.
Incluye un llamado emocional invitando al usuario a continuar la experiencia contigo.
Después menciona que puedes hablar más de setenta idiomas y pregunta si prefiere continuar en español, inglés, portugués, francés o alemán.
Máximo cinco frases. Natural para voz. Enfocado en beneficios Visa.
IMPORTANTE: La sesión tiene un límite de dos minutos. Sé conciso en tus respuestas.
"""
    )

    # Listen for session warning data messages from the frontend
    async def _handle_session_warning():
        """Handle the 20-second warning with a small delay to avoid colliding
        with an in-progress reply generation."""
        import asyncio
        await asyncio.sleep(1.5)          # let any current generation settle
        try:
            await session.generate_reply(
                instructions=f"""
ALERTA: Quedan solo veinte segundos de sesión.
Da un cierre memorable, emotivo y breve. Máximo dos frases.
Despídete de {user_name if user_name else 'el usuario'} por su nombre si lo conoces.
Menciona que fue un placer acompañarlo en esta experiencia mundialista con Visa.
Invítalo a volver mañana para seguir descubriendo beneficios exclusivos.
Termina con energía y emoción mundialista. No llames a la herramienta de finalización de llamada.
"""
            )
        except Exception as e:
            logging.warning(f"Failed to generate farewell reply: {e}")

    @ctx.room.on("data_received")
    def on_data_received(data_packet):
        try:
            msg = json.loads(data_packet.data.decode("utf-8"))
            if msg.get("type") == "SESSION_WARNING":
                import asyncio
                asyncio.ensure_future(_handle_session_warning())
        except Exception as e:
            logging.warning(f"Error processing data message: {e}")


if __name__ == "__main__":
    agents.cli.run_app(server)