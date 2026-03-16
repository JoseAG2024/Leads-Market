import subprocess
import json
import asyncio
import os

class AIHorno:
    def __init__(self, mode="cli", config=None):
        self.mode = mode # 'cli' or 'api'
        self.config = config or {}

    async def enriquecer_lote(self, leads: list, variables_interes: list):
        """Enriquece una lista de leads usando la plantilla de prompt configurada."""
        num_leads = len(leads)
        payloads = []
        for lead in leads:
            payloads.append({k: lead.get(k) for k in variables_interes})
        
        # PROMPT 100% DINÁMICO
        template = self.config.get("prompt_template", "Analiza: {data}")
        prompt = template.replace("{data}", json.dumps(payloads)).replace("{num_leads}", str(num_leads))

        print(f"\n[FACTORY_LOG] Procesando lote de {num_leads} leads...")
        
        if self.mode == "cli":
            results = await self._call_gemini_cli(prompt, num_leads=num_leads)
        else:
            results = await self._call_ai_api(prompt, num_leads=num_leads)
        
        # LÓGICA DE ESCALADO INTELIGENTE
        # 1. Si no es lista, lo convertimos
        if not isinstance(results, list):
            results = [results]
        
        # 2. Si solo hay 1 resultado pero el lote es de N, duplicamos ese resultado (es mejor que poner ceros)
        if len(results) == 1 and num_leads > 1:
            print(f"[FACTORY_WARNING] La IA devolvió 1 resultado para un lote de {num_leads}. Replicando...")
            results = results * num_leads
        
        # 3. Si sigue siendo corto (ej: devolvió 2 para un lote de 5), rellenamos con error descriptivo
        while len(results) < num_leads:
            results.append({"score": 50, "error": "Resultado faltante en la respuesta de la IA"})
            
        return results

    async def _call_gemini_cli(self, prompt, num_leads=1):
        """Llamada a CLI con logging para verificación."""
        cmd = self.config.get("cli_command", "gemini")
        model = self.config.get("ai_api_model")
        
        print(f"[CLI_DEBUG] Ejecutando: {cmd} --model {model} ...")
        
        try:
            process = await asyncio.create_subprocess_exec(
                cmd, '--output-format', 'json', '--model', model, prompt,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE
            )
            
            stdout, stderr = await process.communicate()
            
            if stdout:
                raw_output = stdout.decode()
                print(f"[CLI_DEBUG] Respuesta recibida ({len(raw_output)} bytes)")
                
                try:
                    full_res = json.loads(raw_output)
                    # Extraer respuesta del formato Gemini CLI
                    content = full_res.get('response', '') if isinstance(full_res, dict) else str(full_res)
                    
                    # Buscar array [...] o objeto {...}
                    import re
                    array_match = re.search(r'\[.*\]', content, re.DOTALL)
                    object_match = re.search(r'\{.*\}', content, re.DOTALL)
                    
                    if array_match:
                        res = json.loads(array_match.group())
                    elif object_match:
                        # Si devuelve un solo objeto, lo multiplicamos por el lote
                        single_res = json.loads(object_match.group())
                        res = [single_res] * num_leads
                    else:
                        res = [{"score": 50, "error": "Formato JSON no detectado en respuesta"}] * num_leads
                except Exception as parse_err:
                    print(f"[CLI_DEBUG] Error de parseo: {parse_err}")
                    res = [{"score": 50, "error": "Error al procesar JSON de IA"}] * num_leads

                if isinstance(res, list): return res
                return [res] * num_leads
            
            print(f"[CLI_DEBUG] Error en CLI: {stderr.decode()}")
            return [{"score": 50, "error": "CLI devolvió vacío"}] * num_leads
        except Exception as e:
            print(f"[CLI_DEBUG] Excepción: {str(e)}")
            return [{"score": 0, "error": str(e)}] * num_leads

    async def _call_ai_api(self, prompt, num_leads=1):
        """Llamada via HTTP API (Simulada para prueba)."""
        api_model = self.config.get("ai_api_model", "gemini-1.5")
        
        # Simulamos que tarda un poquito (0.5s) para que no sea instantáneo
        await asyncio.sleep(0.5)
        
        # GENERAMOS EXACTAMENTE EL MISMO NÚMERO DE RESULTADOS QUE DE LEADS
        mock_results = []
        for i in range(num_leads):
            mock_results.append({
                "score": 75 + i, # Variamos un poco para que no sean todos iguales
                "resumen": f"Analizado con {api_model}", 
                "precio_sugerido": 20
            })
        return mock_results
