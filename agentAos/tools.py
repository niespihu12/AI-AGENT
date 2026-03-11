from livekit.agents import function_tool, RunContext, get_job_context
import logging
from livekit import api

@function_tool()
async def end_call(context: RunContext) -> str:
    """
    Ends the current call/session when the interaction is complete.
    
    """
    job_ctx = get_job_context()
    if job_ctx is None:
        logging.error("Failed to get job context.")
        return "error"
    try:
        await job_ctx.api.room.delete_room(
            api.DeleteRoomRequest(room=job_ctx.room.name)
        )
        logging.info(f"Successfully ended call for room {job_ctx.room.name}.")
        return "ended"
        
    except Exception as e:
        logging.error(f"Failed to end call: {e}")
        return "error"


