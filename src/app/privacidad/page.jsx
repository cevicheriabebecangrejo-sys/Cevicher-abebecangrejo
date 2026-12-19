import React from 'react';
import Link from 'next/link';
import { RESTAURANT } from '../../data/restaurant';

export const metadata = {
  title: 'Privacidad y Términos de Promociones',
  alternates: { canonical: '/privacidad/' },
};

export default function PrivacidadPage() {
  return (
    <main className="anim-page max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="bg-white rounded-[28px] p-6 md:p-10 border border-[#0A2239]/10 shadow-sm space-y-5">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7]">Transparencia · Bebé Cangrejo</span>
        <h1 className="text-3xl font-black text-[#06203A]">Privacidad y Términos de Promociones</h1>

        <section className="space-y-3">
          <h2 className="text-lg font-black text-[#0A2239]">1. Política de Privacidad</h2>
          <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
            En <strong>Cevichería Bebé Cangrejo</strong> no procesamos ni almacenamos datos de tarjetas bancarias en línea. Todos los pagos se coordinan directamente al confirmar tu pedido por WhatsApp o en nuestro local.
          </p>
          <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
            Solo guardamos de forma segura los datos mínimos necesarios para preparar tu delivery y acreditar tus sellos y premios del <strong>Club VIP</strong> (nombre, celular y código de pedido).
          </p>
        </section>

        <section id="terminos" className="pt-4 border-t border-[#0A2239]/10 space-y-3">
          <h2 className="text-lg font-black text-[#0A2239]">2. Términos y Condiciones de Cupos, Sellos y Ruleta VIP</h2>
          <ul className="space-y-2.5 text-sm sm:text-base text-[#334155] leading-relaxed list-disc pl-5">
            <li>
              <strong>Cupos de ahorro por pedido único (S/ 50, S/ 100, S/ 200, S/ 500):</strong> Aplican únicamente sobre el subtotal de platos de <strong>un solo pedido</strong>, sujetos a disponibilidad de cupos activos. No incluyen costo de delivery y <strong>no son acumulables</strong> con otros pedidos del día, cupones manuales ni premios de la Ruleta VIP.
            </li>
            <li>
              <strong>Club VIP y límite de sellos:</strong> Se otorga <strong>+1 sello</strong> desde S/ 20 y <strong>+2 sellos</strong> desde S/ 50, calculados sobre el <strong>total final pagado en platos</strong> (después de aplicar cupos o cupones de descuento y sin incluir costo de delivery), con un tope de <strong>máximo 2 sellos por compra al día por número de celular</strong> (sin importar si se realizan varios pedidos el mismo día). Los sellos se acreditan únicamente tras compra confirmada y pagada, son personales, intransferibles y no canjeables por dinero.
            </li>
            <li>
              <strong>Premios y vales de la Ruleta VIP:</strong> Todos los platos gratis y vales de consumo (S/ 15, S/ 30, S/ 50 y S/ 100) son exclusivos para consumo en carta o delivery de Bebé Cangrejo, <strong>no generan vuelto ni cambio en efectivo</strong>, están sujetos a stock del día y tienen una vigencia máxima de <strong>30 días calendario</strong> desde el giro. El canje se realiza en el siguiente pedido y no incluye delivery (salvo el premio específico de Delivery 1 mes).
            </li>
            <li>
              <strong>Horarios, reservas y delivery:</strong> Atendemos de martes a viernes de 9:00 a. m. a 9:00 p. m., y sábados y domingos de 9:00 a. m. a 6:00 p. m. (lunes descanso). El costo de delivery (S/ 2.00 a S/ 4.00) depende de la zona de cobertura en Jicamarca y alrededores. La Causa Acevichada se coordina con reserva anticipada.
            </li>
            <li>
              <strong>Control anti-fraude y vigencia:</strong> Cevichería Bebé Cangrejo se reserva el derecho de actualizar precios, cupos o promociones sin previo aviso, así como de anular sellos, cupos o premios obtenidos mediante pedidos cancelados, cuentas duplicadas o uso indebido del sistema.
            </li>
          </ul>
        </section>

        <p className="text-sm text-[#475569] pt-2">
          Para consultas, reclamos o eliminación de tus datos, escríbenos por WhatsApp al <strong>+51 {RESTAURANT.phoneDisplay}</strong>.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/" className="inline-block px-5 py-2.5 rounded-xl bg-[#0A2239] hover:bg-[#0284C7] text-white font-bold text-sm transition-colors">
            ← Volver al inicio
          </Link>
          <Link href="/club/" className="inline-block px-5 py-2.5 rounded-xl bg-[#F0F9FF] hover:bg-[#E0F2FE] text-[#0284C7] border border-[#0284C7]/25 font-bold text-sm transition-colors">
            Ir al Club VIP
          </Link>
        </div>
      </div>
    </main>
  );
}
