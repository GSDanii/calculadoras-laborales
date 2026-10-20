/**
 * Lógica de cliente de la calculadora de sueldo neto: lee el formulario,
 * llama al motor y pinta los resultados. Depende de los ids del marcado
 * (#calc, #hijos, #hijoTpl, #netoMensual…); los elementos de la barra de
 * reparto (#barNeto, #barSs, #barIrpf) son opcionales.
 */
import {
  calcularSueldoNeto,
  type DatosTrabajador,
  type Descendiente,
  type GrupoCotizacion,
} from '../engine';

const form = document.querySelector<HTMLFormElement>('#calc')!;
const hijos = document.querySelector<HTMLDivElement>('#hijos')!;
const tpl = document.querySelector<HTMLTemplateElement>('#hijoTpl')!;
const $ = (id: string) => document.getElementById(id)!;
const $opt = (id: string) => document.getElementById(id);

const eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always' });
const pct = (x: number) =>
  `${x.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`;

function leerDatos(): DatosTrabajador | null {
  const f = new FormData(form);
  const bruto = Number(f.get('bruto'));
  if (!Number.isFinite(bruto) || bruto < 0 || f.get('bruto') === '') return null;

  const contrato = String(f.get('contrato'));
  const anio = Number(f.get('anio'));
  const descendientes: Descendiente[] = [...hijos.querySelectorAll('.hijo')]
    .map((el) => ({
      anioNacimiento: Number(el.querySelector<HTMLInputElement>('[data-campo="anio"]')!.value),
      porEntero: !el.querySelector<HTMLInputElement>('[data-campo="compartido"]')!.checked,
    }))
    .filter((d) => Number.isFinite(d.anioNacimiento) && d.anioNacimiento > 1900);

  return {
    brutoAnual: bruto,
    pagas: f.get('pagas') === '14' ? 14 : 12,
    ...(anio > 1900 ? { anioNacimiento: anio } : {}),
    situacionFamiliar: Number(f.get('situacion')) as 1 | 2 | 3,
    modalidadContrato: contrato === 'indefinido' ? 'indefinido' : 'temporal',
    tipoContratoIrpf: contrato === 'temporalCorto' ? 'inferiorAnio' : 'general',
    grupoCotizacion: Number(f.get('grupo')) as GrupoCotizacion,
    discapacidad: {
      grado: f.get('discapacidad') as 'ninguna' | '33a65' | '65',
      movilidadReducida: f.has('movilidadReducida'),
    },
    descendientes,
    movilidadGeografica: f.has('movilidadGeografica'),
    ceutaMelillaLaPalma: f.has('ceuta'),
    prestamoVivienda: f.has('prestamo'),
  };
}

function fila(th: string, td: string) {
  const tr = document.createElement('tr');
  const a = document.createElement('th');
  const b = document.createElement('td');
  a.textContent = th;
  b.textContent = td;
  tr.append(a, b);
  return tr;
}

function barra(id: string, parte: number, total: number) {
  const el = $opt(id);
  if (el) el.style.width = `${total > 0 ? (parte / total) * 100 : 0}%`;
}

function render() {
  const datos = leerDatos();
  if (!datos) {
    $('netoMensual').textContent = '—';
    return;
  }
  const r = calcularSueldoNeto(datos);
  const ret = r.retencion;
  const ss = r.cotizaciones;

  $('netoMensual').textContent = eur.format(r.netoMensual);
  $('pagasTexto').textContent =
    r.pagas === 14 ? 'en 14 pagas (12 mensualidades + 2 extra)' : 'en 12 pagas (extras prorrateadas)';
  $('rBruto').textContent = eur.format(r.brutoAnual);
  $('rSs').textContent = `− ${eur.format(ss.totalAnual)}`;
  $('rTipoSs').textContent = `(${pct(ss.tipo * 100)})`;
  $('rIrpf').textContent = `− ${eur.format(ret.importe)}`;
  $('rTipoIrpf').textContent = `(${pct(ret.tipo)})`;
  $('rNeto').textContent = eur.format(r.netoAnual);

  barra('barNeto', r.netoAnual, r.brutoAnual);
  barra('barSs', ss.totalAnual, r.brutoAnual);
  barra('barIrpf', ret.importe, r.brutoAnual);
  const pctNeto = $opt('pctNeto');
  if (pctNeto) pctNeto.textContent = r.brutoAnual > 0 ? pct((r.netoAnual / r.brutoAnual) * 100) : '—';

  const smi = $('smi');
  smi.hidden = r.deduccionSmi <= 0;
  smi.textContent = `Podrías recuperar hasta ${eur.format(r.deduccionSmi)} en la declaración de la renta por la deducción para perceptores del SMI (si el resto de tus rentas no supera 6.500 €).`;

  const avisos = $('avisos');
  avisos.replaceChildren(...r.avisos.map((a) => Object.assign(document.createElement('li'), { textContent: a })));
  avisos.hidden = r.avisos.length === 0;

  const pasos = $('pasos').querySelector('tbody')!;
  pasos.replaceChildren(
    fila('Base de cotización mensual', eur.format(ss.baseMensual)),
    fila('Cotización mensual', eur.format(ss.cuotaMensual + ss.solidaridadMensual)),
    fila('Rendimiento neto (RNT)', eur.format(ret.rnt)),
    fila('Reducción art. 20', eur.format(ret.red20)),
    fila('Otros gastos deducibles', eur.format(ret.otrosGastos)),
    fila('Base para calcular el tipo', eur.format(ret.base)),
    fila('Mínimo personal y familiar', eur.format(ret.minPerFa)),
    fila('Límite sin retención', eur.format(ret.limiteExcluyente)),
    fila('Cuota sobre la base', eur.format(ret.cuota1)),
    fila('Cuota sobre el mínimo', eur.format(ret.cuota2)),
    fila('Cuota de retención', eur.format(ret.exento ? 0 : ret.dif)),
    fila('Tipo de retención', pct(ret.tipo)),
  );
}

$('addHijo').addEventListener('click', () => {
  hijos.append(tpl.content.cloneNode(true));
  render();
});
hijos.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest('[data-accion="quitar"]');
  if (btn) {
    btn.closest('.hijo')!.remove();
    render();
  }
});
form.addEventListener('input', render);
form.addEventListener('change', render);
form.addEventListener('submit', (e) => e.preventDefault());
render();
