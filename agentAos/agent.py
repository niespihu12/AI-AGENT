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
from tools import end_call, show_agents
import os

load_dotenv(".env.local")


class Assistant(Agent):
    def __init__(self) -> None:
        super().__init__(instructions=AGENT_INSTRUCTIONS, tools=[show_agents, end_call])


server = AgentServer()


@server.rtc_session(agent_name="my-agent")
async def my_agent(ctx: agents.JobContext):
    session = AgentSession(
        stt=openai.STT(
            model="whisper-1"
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
    
    avatar = anam.AvatarSession(
        persona_config=anam.PersonaConfig(
            name="Bussie",
            avatarId="b07feef5-9aac-4cf3-a987-a7e9054e9355",
        )
    )

    await avatar.start(session, room=ctx.room)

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
        instructions="Saluda diciendo \"Hola soy Valeria de AION\". Presenta las 6 industrias: Ventas, Finanzas, Cobranza, Logística, Soporte e Infraestructura. Pregunta en cuál necesita ayuda. Máximo 3-4 líneas, sin markdown ni emojis."
    )


if __name__ == "__main__":
    agents.cli.run_app(server)
