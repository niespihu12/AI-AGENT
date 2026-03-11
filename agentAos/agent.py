from dotenv import load_dotenv

from livekit import agents, rtc
from livekit.agents import AgentServer, AgentSession, Agent, room_io
from livekit.plugins import (
    noise_cancellation,
    silero,
    elevenlabs,
    simli,
    openai,
    google,
    anam
)
from livekit.plugins import liveavatar
from livekit.plugins.turn_detector.multilingual import MultilingualModel
from prompts import AGENT_INSTRUCTIONS
from tools import end_call
import os

load_dotenv(".env.local")


class Assistant(Agent):
    def __init__(self) -> None:
        super().__init__(instructions=AGENT_INSTRUCTIONS, tools=[end_call])


server = AgentServer()


@server.rtc_session(agent_name="my-agent")
async def my_agent(ctx: agents.JobContext):
    session = AgentSession(
        stt=openai.STT(
            model="whisper-1",
            language="es",
        ),
        llm=openai.responses.LLM(model="gpt-5-mini", temperature=0.7),
        tts=elevenlabs.TTS(
            voice_id="b2htR0pMe28pYwCY9gnP",
            model="eleven_flash_v2_5",
            voice_settings=elevenlabs.VoiceSettings(
                stability=0.5,
                similarity_boost=0.80,
                speed=1.0,
            ),
            language="es",
        ),
        vad=silero.VAD.load(),
    )

    # avatar = simli.AvatarSession(
    #     simli_config=simli.SimliConfig(
    #         api_key=os.getenv("SIMLI_API_KEY"),
    #         face_id="cace3ef7-a4c4-425d-a8cf-a5358eb0c427",
    #     ),
    # )

    # await avatar.start(session, room=ctx.room)

    await session.start(
        room=ctx.room,
        agent=Assistant(),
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

    await session.generate_reply(
        instructions="Preséntate como Valeria con calidez y energía. Di algo como: Hola, soy Valeria, tu asistente inteligente de AION. Estoy aquí para ayudarte a descubrir cómo nuestros agentes de inteligencia artificial pueden transformar la operación de tu empresa con resultados desde el primer día. Luego haz una pausa breve y pregunta de forma natural: Cuéntame, ¿qué te gustaría conocer primero? Puedo hablarte sobre las industrias que impactamos o los beneficios que nuestros agentes pueden ofrecer a tu empresa. Mantén el tono conversacional, cálido y profesional. No uses listas, viñetas ni markdown. Recuerda que es una conversación por voz."
    )


if __name__ == "__main__":
    agents.cli.run_app(server)
