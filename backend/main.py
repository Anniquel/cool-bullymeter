import os
import json
from typing import Literal, List
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types

app = FastAPI(title="Bullyómetro AI API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

class SolicitudTraduccion(BaseModel):
    texto: str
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
    participantes: List[ResumenPersona]

@app.post("/traducir-tono", response_model=RespuestaTraduccion)
def traducir_tono(datos: SolicitudTraduccion):
    instruccion = (
        "Eres un traductor humorístico de comunicación de oficina. "
        "Mantén siempre un tono ligero, gracioso y apto para colegas, nunca ofensivo. "
        "Clasifica la tensión en: verde (aceptable), amarillo (regular), "
        "naranja (molesto) o rosado (peligroso)."
    )
    prompt = (
        f"Modo: {datos.modo}. Analiza este mensaje laboral: '{datos.texto}'. "
        "Si es 'decodificar', explica con humor qué quiso decir realmente. "
        "Si es 'suavizar', reescríbelo de forma ultra diplomática."
    )
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=instruccion,
            response_mime_type="application/json",
            response_schema=RespuestaTraduccion,
        ),
    )
    return json.loads(response.text)

@app.post("/analizar-drama")
def analizar_drama(datos: SolicitudDrama):
    prompt = (
        f"Aquí están los puntajes de la oficina esta semana: {datos.model_dump_json()}. "
        "Actúa como un juez de paz dramático pero chistoso. Da un veredicto de 3 líneas "
        "nombrando al 'Peligro Público' y al 'Mártir de la Oficina', y sugiere una tregua."
    )
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
    ) 
    return {"veredicto": response.text}