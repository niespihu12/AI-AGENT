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
from google.genai.types import Modality
import os

load_dotenv(".env.local")

AGENT_NAME = os.getenv("AGENT_NAME", "my-agent")


def get_max_agent_jobs() -> int:
    try:
        return max(1, int(os.getenv("MAX_AGENT_JOBS", "2")))
    except ValueError:
        return 2


MAX_AGENT_JOBS = get_max_agent_jobs()


def compute_load(agent_server: AgentServer) -> float:
    return min(len(agent_server.active_jobs) / MAX_AGENT_JOBS, 1.0)


class Assistant(Agent):
    def __init__(self) -> None:
        super().__init__(instructions=AGENT_INSTRUCTIONS, tools=[show_agents, end_call])


server = AgentServer(host="0.0.0.0", port=8081, load_threshold=0.75)
server.load_fnc = compute_load


@server.rtc_session(agent_name=AGENT_NAME)
async def my_agent(ctx: agents.JobContext):
    # session = AgentSession(
    #     stt=openai.STT(
    #         model="whisper-1"
    #     ),
    #     llm=openai.responses.LLM(model="gpt-5-mini", temperature=0.7),
    #     tts=elevenlabs.TTS(
    #         voice_id="b2htR0pMe28pYwCY9gnP",
    #         model="eleven_flash_v2_5",
    #             voice_settings=elevenlabs.VoiceSettings(
    #                 stability=0.5,
    #                 similarity_boost=0.80,
    #                 speed=1.0,
    #             ),
    #             language="es",
    #     ),
    #     vad=silero.VAD.load(),
    # )
    
    session = AgentSession(
        llm=openai.realtime.RealtimeModel(
            model="gpt-realtime",
            modalities=["text"],
        ),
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
    )
    
    # session = AgentSession(
    #     llm=google.realtime.RealtimeModel(
    #         modalities=[Modality.TEXT]
    #     ),
    #     tts=elevenlabs.TTS(
    #         voice_id="b2htR0pMe28pYwCY9gnP",
    #         model="eleven_flash_v2_5",
    #         voice_settings=elevenlabs.VoiceSettings(
    #             stability=0.5,
    #             similarity_boost=0.80,
    #             speed=1.0,
    #         ),
    #         language="es",
    #     ),
    # )
    
    # session = AgentSession(
    #     stt=elevenlabs.STT(),
    #     llm=google.LLM(
    #         model="gemini-2.5-flash",
    #         temperature=0.7,
    #     ),
    #     tts=elevenlabs.TTS(
    #         voice_id="b2htR0pMe28pYwCY9gnP",
    #         model="eleven_flash_v2_5",
    #             voice_settings=elevenlabs.VoiceSettings(
    #                 stability=0.5,
    #                 similarity_boost=0.80,
    #                 speed=1.0,
    #             ),
    #             language="es",
    #     ),
    #     vad=silero.VAD.load(),
    #     turn_detection=MultilingualModel(),
    # )
    
    # session = AgentSession(
    #     stt=elevenlabs.STT(),
    #     llm=openai.LLM.with_ollama(
    #         model="granite4:3b",
    #         base_url="http://localhost:11434/v1",
    #     ),
    #     tts=elevenlabs.TTS(
    #         voice_id="b2htR0pMe28pYwCY9gnP",
    #         model="eleven_flash_v2_5",
    #             voice_settings=elevenlabs.VoiceSettings(
    #                 stability=0.5,
    #                 similarity_boost=0.80,
    #                 speed=1.0,
    #             ),
    #             language="es",
    #     ),
    #     vad=silero.VAD.load(),
    #     turn_detection=MultilingualModel(),
    # )
    
    # avatar = simli.AvatarSession(
    #     simli_config=simli.SimliConfig(
    #         api_key=os.getenv("SIMLI_API_KEY"),
    #         face_id="cace3ef7-a4c4-425d-a8cf-a5358eb0c427",
    #     ),
    # )

    # await avatar.start(session, room=ctx.room)
    
    avatar = anam.AvatarSession(
        persona_config=anam.PersonaConfig(
            name="AION",
            avatarId="ee63c784-214b-48aa-88ab-f1a538de9b2f",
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
