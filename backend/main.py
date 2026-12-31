import os
import json
from typing import Literal, List
from dotenv import load_dotenv

# FastAPI crea la API; Pydantic valida los datos que entran y salen.
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Cliente y configuración de respuesta del SDK de Google Gemini.
from google import genai
from google.genai import types

load_dotenv()

# La aplicación registra rutas HTTP y genera su documentación automáticamente.
app = FastAPI(title="Bullyómetro AI API")

allowed_origins = [
    origin.strip()
    for origin in os.environ.get("ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]

# CORS controla qué páginas web pueden llamar a esta API desde el navegador.
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?|https://([a-zA-Z0-9-]+\.)*netlify\.app",
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# La clave se lee del entorno; no debe escribirse directamente en el código.
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

# Estos modelos describen y validan la forma de los datos recibidos y devueltos.
class SolicitudTraduccion(BaseModel):
    texto: str
    # Literal restringe el campo a una de estas dos opciones.
    modo: Literal["decodificar", "suavizar"]

class RespuestaTraduccion(BaseModel):
    traduccion_real: str
    nivel_sugerido: Literal["verde", "amarillo", "naranja", "rosado"]
    etiqueta_nivel: str
    consejo: str

class ResumenPersona(BaseModel):
    nombre: str
    bullyometro_total: int
    bullygnometro_total: int
    rosados: int

class SolicitudDrama(BaseModel):
    # Cada elemento de la lista debe cumplir el modelo ResumenPersona.
    participantes: List[ResumenPersona]

@app.get("/health")
def health():
    return {"status": "ok"}

# El decorador conecta esta función con las solicitudes POST a esta ruta.
@app.post("/traducir-tono", response_model=RespuestaTraduccion)
def traducir_tono(datos: SolicitudTraduccion):
    # Las cadenas entre paréntesis se concatenan automáticamente.
    instruccion = (
        "Eres un traductor humorístico de comunicación de oficina. "
        "Mantén siempre un tono ligero, gracioso y apto para colegas, nunca ofensivo, pero manteniento un hablado dominicano. "
        "Clasifica la tensión en: verde (aceptable), amarillo (regular), "
        "naranja (molesto) o rosado (peligroso)."
    )
    # Las f-strings insertan valores del modelo validado dentro del texto.
    prompt = (
        f"Modo: {datos.modo}. Analiza este mensaje laboral: '{datos.texto}'. "
        "Si es 'decodificar', explica con humor qué quiso decir realmente. "
        "Si es 'suavizar', reescribe el mensaje en español profesional, claro y cordial. Conserva la intención y los datos, sin chistes ni modismos."
    )
    # Envía el prompt a Gemini y pide una respuesta JSON con la forma indicada.
    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=instruccion,
            response_mime_type="application/json",
            response_schema=RespuestaTraduccion,
        ),
    )
    # Convierte el JSON que devuelve Gemini en un diccionario de Python.
    return json.loads(response.text)

# Esta ruta recibe puntajes y devuelve un veredicto generado por Gemini.
@app.post("/analizar-drama")
def analizar_drama(datos: SolicitudDrama):
    # model_dump_json serializa el modelo validado para incluirlo en el prompt.
    prompt = (
        f"Aquí están los puntajes de la oficina esta semana: {datos.model_dump_json()}. "
        "Eres un juez de paz de oficina, dramático y con humor dominicano natural."
        "Usa solo los datos recibidos y no inventes hechos. Burla la situación, nunca el físico, género, origen ni vida personal. Da 3 líneas y una sentencia ligera de reconciliación. (ej: x deberia comprarle desayuno a y)"
    )
    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
    ) 
    return {"veredicto": response.text}