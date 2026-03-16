import asyncio
import sqlite3
import json
from typing import List, Callable, Awaitable

class ProcessingEngine:
    def __init__(self, concurrency_limit: int = 5):
        self.semaphore = asyncio.Semaphore(concurrency_limit)
        self.db_path = "baker_work.db"

    async def process_batch(self, chunks: List[List[int]], processing_func: Callable[[List[int]], Awaitable[List[dict]]]):
        """Procesa micro-lotes de leads en paralelo."""
        tasks = []
        for chunk in chunks:
            tasks.append(self._process_single_chunk(chunk, processing_func))
        
        return await asyncio.gather(*tasks)

    async def _process_single_chunk(self, chunk_ids: List[int], func: Callable[[List[int]], Awaitable[List[dict]]]):
        async with self.semaphore:
            try:
                # La función ya se encarga de cargar datos, llamar IA y preparar resultados
                results = await func(chunk_ids)
                
                # Guardar ráfaga de resultados en DB
                if results:
                    self._update_leads_batch(results)
                return results
            except Exception as e:
                print(f"Error procesando chunk: {e}")
                return None

    def _update_leads_batch(self, results: List[dict]):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        for res in results:
            cursor.execute(
                "UPDATE working_leads SET status = ?, score = ?, data_normalized = ? WHERE id = ?",
                (res.get('status', 'enriched'), res.get('score', 0), res.get('data_normalized', '{}'), res.get('id'))
            )
        conn.commit()
        conn.close()

    def _get_lead(self, lead_id):
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        row = cursor.execute("SELECT * FROM working_leads WHERE id = ?", (lead_id,)).fetchone()
        conn.close()
        return dict(row) if row else None

    def _update_lead(self, lead_id, result):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE working_leads SET status = ?, score = ?, data_normalized = ? WHERE id = ?",
            (result.get('status', 'processed'), result.get('score', 0), json.dumps(result), lead_id)
        )
        conn.commit()
        conn.close()

    def _mark_error(self, lead_id, error_msg):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("UPDATE working_leads SET status = 'error', error_log = ? WHERE id = ?", (error_msg, lead_id))
        conn.commit()
        conn.close()
