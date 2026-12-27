import type { APIRoute } from 'astro';
import { costCsv } from '../lib/dataset';

export const GET: APIRoute = () => new Response(costCsv(), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
