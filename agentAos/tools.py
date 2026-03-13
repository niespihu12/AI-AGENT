from livekit.agents import function_tool, RunContext, get_job_context
import json
import logging
from livekit import api
from typing import List


AGENT_IMAGES = {
    "ALIA": "/agents/alia.svg",
    "MADI": "/agents/madi.svg",
    "FINTRIA": "/agents/FINTRIA.svg",
    "VERA": "/agents/vera.svg",
    "KAROL": "/agents/karol.svg",
    "FLEETAI": "/agents/fletai.svg",
    "HEALTH ENVIRON": "/agents/health.png",
    "MUXI": "/agents/muxi.svg",
    "TELEMEDICINA": "/agents/telemedicina.svg",
    "INFINITY": "/agents/infinity.png",
}


AGENT_SUMMARY = {
    "ALIA": {
        "industry": "Ventas y Seguros",
        "tagline": "De la carpeta de entrada al sistema y las ventas digitales.",
        "summary": "Automatiza procesamiento documental, cotización y cierre con alta precisión.",
    },
    "MADI": {
        "industry": "Finanzas",
        "tagline": "MADI no busca datos. MADI entiende tu negocio.",
        "summary": "Analista financiero virtual que entrega insights en segundos con narrativa ejecutiva.",
    },
    "FINTRIA": {
        "industry": "Finanzas",
        "tagline": "Cero fraude, cero espera, cero intervención humana.",
        "summary": "Valida comprobantes en portal bancario con RPA y conciliación express multicanal.",
    },
    "VERA": {
        "industry": "Cobranza",
        "tagline": "Cobranza inteligente con empatía.",
        "summary": "Prioriza contactos con motor predictivo y mejora recuperación de cartera 24/7.",
    },
    "KAROL": {
        "industry": "Logística y Transporte",
        "tagline": "Reemplaza las llamadas manuales de seguimiento.",
        "summary": "Monitorea flota en tiempo real y gestiona novedades críticas de forma conversacional.",
    },
    "FLEETAI": {
        "industry": "Logística y Transporte",
        "tagline": "Detecta fallas antes de que el conductor las sienta.",
        "summary": "Telemetría inteligente para rutas, combustible y mantenimiento predictivo.",
    },
    "HEALTH ENVIRON": {
        "industry": "Salud y Logística Médica",
        "tagline": "Trazabilidad sin margen de error.",
        "summary": "Controla cadena de custodia de dispositivos con visibilidad y cumplimiento INVIMA.",
    },
    "MUXI": {
        "industry": "Soporte Técnico",
        "tagline": "Un ingeniero especializado, siempre disponible.",
        "summary": "Soporte N2 automatizado con runbooks internos y escalamiento inteligente a N3.",
    },
    "TELEMEDICINA": {
        "industry": "Salud",
        "tagline": "Atención médica desde cualquier dispositivo.",
        "summary": "Triaje inteligente con atención médica en menos de 5 minutos, 24/7.",
    },
    "INFINITY": {
        "industry": "Infraestructura y Energía",
        "tagline": "Convierte tus estaciones de carga en un activo rentable.",
        "summary": "Monitorea y optimiza infraestructura de carga eléctrica con control de demanda.",
    },
}


def _normalize_agent_name(nombre: str) -> str:
    normalized = nombre.strip().upper()
    aliases = {
        "FLEET AI": "FLEETAI",
        "HEALTH": "HEALTH ENVIRON",
    }
    return aliases.get(normalized, normalized)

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
async def show_agents(context: RunContext, nombres: List[str]) -> str:
    """
    Muestra en pantalla tarjetas visuales de uno o varios agentes de AION.
    Usa esta herramienta cuando el usuario pregunte por agentes específicos,
    quiera comparar agentes o pida ver información visual de agentes.

    Args:
        nombres: Lista de nombres de agentes. Válidos: ALIA, MADI, FINTRIA,
            VERA, KAROL, FLEETAI, HEALTH ENVIRON, MUXI, TELEMEDICINA, INFINITY.
    """
    try:
        agents = []
        for nombre in nombres:
            name_key = _normalize_agent_name(nombre)
            image_url = AGENT_IMAGES.get(name_key)
            summary_data = AGENT_SUMMARY.get(name_key, {})
            if image_url:
                agents.append(
                    {
                        "name": name_key,
                        "image_url": image_url,
                        "industry": summary_data.get("industry", ""),
                        "tagline": summary_data.get("tagline", ""),
                        "summary": summary_data.get("summary", ""),
                    }
                )
            else:
                logging.warning(f"Agent not found: {nombre}")

        if not agents:
            return "No se encontraron agentes validos para mostrar."

        job_ctx = get_job_context()
        if job_ctx is None:
            logging.error("Failed to get job context for show_agents.")
            return "error"

        participant_identities = list(job_ctx.room.remote_participants.keys())
        if not participant_identities:
            logging.error("No remote participants available for RPC.")
            return "No hay participantes remotos para mostrar agentes."

        destination_identity = participant_identities[0]
        response = await job_ctx.room.local_participant.perform_rpc(
            destination_identity=destination_identity,
            method="client.showAgents",
            payload=json.dumps({"type": "show_agents", "agents": agents}),
            response_timeout=30.0,
        )

        agent_names = ", ".join([a["name"] for a in agents])
        logging.info(f"Agent cards shown: {agent_names}, response: {response}")
        return f"Agentes mostrados correctamente: {agent_names}"

    except Exception as e:
        logging.error(f"Error showing agents: {e}")
        return f"No se pudieron mostrar agentes: {str(e)}"


