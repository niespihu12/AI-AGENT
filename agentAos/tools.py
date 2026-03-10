from livekit.agents import function_tool, RunContext, get_job_context
import logging
from livekit import api

try:
    from langchain_community.tools import DuckDuckGoSearchRun
    _ddg = DuckDuckGoSearchRun()
except ImportError:
    _ddg = None
    logging.warning("langchain-community no instalado; search_web no disponible.")
except Exception as e:
    _ddg = None
    logging.warning(f"No se pudo inicializar DuckDuckGo: {type(e).__name__}: {e}")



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


@function_tool()
async def search_web(context: RunContext, query: str) -> str:
    """
    Searches the web using DuckDuckGo when the question cannot be answered
    from the built-in knowledge base. Always append 'Mundial 2026 México'
    context to the query for relevance.
    """
    if _ddg is None:
        return "La búsqueda web no está disponible en este momento."
    try:
        import asyncio
        search_query = f"{query} Mundial 2026 México"
        result = await asyncio.get_event_loop().run_in_executor(
            None, _ddg.run, search_query
        )
        return result if result else "No encontré resultados relevantes."
    except Exception as e:
        logging.error(f"Error en búsqueda web: {e}")
        return "No pude completar la búsqueda en este momento."