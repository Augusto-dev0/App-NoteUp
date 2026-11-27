// Funções de data. O app mostra datas como "03/12/2026" ou "03/12/2026 20:00".

const doisDigitos = (n) => String(n).padStart(2, '0');

// Date -> "03/12/2026"
export function formatarData(data) {
  return `${doisDigitos(data.getDate())}/${doisDigitos(data.getMonth() + 1)}/${data.getFullYear()}`;
}

// Date -> "20:00"
export function formatarHora(hora) {
  return `${doisDigitos(hora.getHours())}:${doisDigitos(hora.getMinutes())}`;
}

// "03/12/2026 20:00" (hora opcional) -> Date local. Devolve null se não for uma data válida.
export function textoParaData(texto) {
  if (!texto) return null;
  const [parteData, parteHora] = texto.split(' ');
  const [dia, mes, ano] = parteData.split('/').map(Number);
  if (!dia || !mes || !ano) return null;
  const [hora, minuto] = parteHora ? parteHora.split(':').map(Number) : [0, 0];
  return new Date(ano, mes - 1, dia, hora, minuto);
}

// Verifica se a data do lembrete é hoje.
// Usa new Date(ano, mes, dia) (hora local). A versão antiga usava new Date('AAAA-MM-DD'),
// que o JavaScript lê como UTC e, em Alagoas (UTC-3), errava o dia.
export function ehHoje(dataHoraStr) {
  const data = textoParaData(dataHoraStr);
  if (!data) return false;
  const hoje = new Date();
  return (
    data.getDate() === hoje.getDate() &&
    data.getMonth() === hoje.getMonth() &&
    data.getFullYear() === hoje.getFullYear()
  );
}

// "03/12/2026 20:00" -> "2026-12-03T20:00:00"  |  "03/12/2026" -> "2026-12-03"
// É o formato que a API espera (hora local, sem fuso).
export function textoParaIso(texto) {
  if (!texto) return null;
  const [parteData, parteHora] = texto.split(' ');
  const [dia, mes, ano] = parteData.split('/');
  const dataIso = `${ano}-${mes}-${dia}`;
  return parteHora ? `${dataIso}T${parteHora}:00` : dataIso;
}

// "2026-12-03T20:00:00" -> "03/12/2026 20:00"  |  "2026-12-03" -> "03/12/2026"
export function isoParaTexto(iso) {
  if (!iso) return null;
  const [parteData, parteHora] = iso.split('T');
  const [ano, mes, dia] = parteData.split('-');
  const dataTexto = `${dia}/${mes}/${ano}`;
  return parteHora ? `${dataTexto} ${parteHora.slice(0, 5)}` : dataTexto;
}
