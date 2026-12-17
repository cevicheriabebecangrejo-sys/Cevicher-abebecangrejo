'use client';

import React, { useState, useMemo } from 'react';
import { Star, Gift, Plus, Minus, Lock, Search, RefreshCw, UserPlus } from 'lucide-react';
import { RESTAURANT, IMAGES } from '../data/restaurant';
import QrBadge from './QrBadge';
import { playTone } from '../utils/sounds';

const MAX_STAMPS = 6;

export default function SelloOwnerClient() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [savedPin, setSavedPin] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedPhone, setSelectedPhone] = useState(null);

  // Quick register walk-in customer
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const callApi = async (payload, pinToUse = savedPin) => {
    setBusy(true);
    setErr('');
    try {
      const res = await fetch('/api/sello/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, pin: pinToUse }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || 'Error de conexión con Neon.');
        setBusy(false);
        return null;
      }
      setMembers(data.members || []);
      setBusy(false);
      return data.members || [];
    } catch {
      setErr('No se pudo conectar al servidor.');
      setBusy(false);
      return null;
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const list = await callApi({ action: 'list' }, pin.trim());
    if (list !== null) {
      setSavedPin(pin.trim());
      setUnlocked(true);
      setPin('');
      if (list.length) setSelectedPhone(list[0].phone);
      playTone('chime', true);
    }
  };

  const handleStamp = async (cli, delta, isReferral = false) => {
    const nextVal = Math.max(0, Math.min(MAX_STAMPS, Number(cli.stamps) + delta));
    const list = await callApi({ action: 'stamp', phone: cli.phone, delta, isReferral });
    if (list) {
      setSelectedPhone(cli.phone);
      playTone(delta > 0 ? 'stamp' : 'remove', true, nextVal);
    }
  };

  const handleRedeem = async (cli) => {
    const list = await callApi({ action: 'redeem', phone: cli.phone });
    if (list) {
      setSelectedPhone(cli.phone);
      playTone('chime', true);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const clean = newPhone.replace(/\D/g, '');
    if (newName.trim().length < 2 || clean.length < 9) {
      setErr('Escribe nombre y celular (9 dígitos).');
      return;
    }
    const list = await callApi({ action: 'create', name: newName.trim(), phone: clean, stamps: 1 });
    if (list) {
      setSelectedPhone(clean);
      setNewName('');
      setNewPhone('');
      playTone('stamp', true, 1);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) => m.phone.includes(q) || m.name.toLowerCase().includes(q) || m.code.includes(q));
  }, [members, search]);

  const activeCard = useMemo(() => {
    return members.find((m) => m.phone === selectedPhone) || members[0] || null;
  }, [members, selectedPhone]);

  const totalStamps = useMemo(() => members.reduce((a, b) => a + Number(b.stamps || 0) + Number(b.redeemed_count || 0) * MAX_STAMPS, 0), [members]);
  const totalRedeemed = useMemo(() => members.reduce((a, b) => a + Number(b.redeemed_count || 0), 0), [members]);

  if (!unlocked) {
    return (
      <div className="max-w-sm mx-auto px-4 py-16">
        <form onSubmit={handleLogin} className="bg-white rounded-3xl p-6 border border-[#0A2239]/15 shadow-xl space-y-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#0A2239] text-[#FCD34D] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-black text-xl text-[#0A2239]">Acceso Privado · Caja</h1>
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="••••"
            className="w-full h-12 px-4 rounded-2xl border border-[#0A2239]/20 text-center text-lg font-black tracking-[0.4em]"
          />
          {err && <p className="text-xs font-bold text-[#DC2626]">{err}</p>}
          <button type="submit" disabled={busy} className="w-full h-11 rounded-2xl bg-[#0A2239] hover:bg-[#E65127] disabled:opacity-60 text-white font-extrabold text-sm cursor-pointer">
            {busy ? 'Verificando...' : 'Ingresar'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      {/* Header + Stats */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#0A2239]/15 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-black uppercase text-[#16A34A]">Conectado a Neon Postgres ✓</span>
            <h1 className="font-black text-2xl text-[#0A2239]">Panel de Sellos en Vivo</h1>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => callApi({ action: 'list' })} disabled={busy} className="px-3.5 py-2 rounded-xl bg-[#FFFBF5] border text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
              <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} /> Actualizar
            </button>
            <button type="button" onClick={() => { setUnlocked(false); setSavedPin(''); }} className="px-3.5 py-2 rounded-xl bg-[#0A2239] text-white text-xs font-extrabold cursor-pointer">
              Salir
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#FFFBF5] border border-[#0A2239]/10"><p className="text-xs text-[#64748B] font-bold">Clientes</p><p className="text-2xl font-black text-[#0A2239] tabular-nums">{members.length}</p></div>
          <div className="p-3.5 rounded-2xl bg-[#FFFBF5] border border-[#0A2239]/10"><p className="text-xs text-[#64748B] font-bold">Sellos dados</p><p className="text-2xl font-black text-[#E65127] tabular-nums">{totalStamps}</p></div>
          <div className="p-3.5 rounded-2xl bg-[#FFFBF5] border border-[#0A2239]/10"><p className="text-xs text-[#64748B] font-bold">Premios canjeados</p><p className="text-2xl font-black text-[#16A34A] tabular-nums">{totalRedeemed}</p></div>
        </div>

        {/* Quick Add Customer */}
        <form onSubmit={handleCreate} className="grid sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#0A2239]/10">
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nuevo cliente (Nombre)" className="h-10 px-3 rounded-xl border bg-[#FFFBF5] text-sm" />
          <input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="Celular (9 dígitos)" inputMode="tel" className="h-10 px-3 rounded-xl border bg-[#FFFBF5] text-sm" />
          <button type="submit" disabled={busy} className="h-10 rounded-xl bg-[#E65127] hover:bg-[#cf451f] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
            <UserPlus className="w-4 h-4" /> Registrar + 1er Sello
          </button>
        </form>
        {err && <p className="text-xs font-bold text-[#DC2626]">{err}</p>}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Customer List */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-5 border border-[#0A2239]/10 shadow-sm space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por celular, nombre o código..." className="w-full h-11 pl-10 pr-4 rounded-2xl border bg-[#FFFBF5] text-sm" />
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-[#64748B] py-6 text-center">Aún no hay clientes registrados. Registra uno arriba o pide que entren a /club/.</p>
          ) : (
            <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
              {filtered.map((cli) => {
                const isSel = activeCard?.phone === cli.phone;
                return (
                  <div
                    key={cli.phone}
                    onClick={() => setSelectedPhone(cli.phone)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${isSel ? 'bg-[#FFF7ED] border-[#E65127] shadow-sm' : 'bg-[#FFFBF5] border-[#0A2239]/10 hover:border-[#0A2239]/30'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-black text-base text-[#0A2239]">{cli.name} <span className="text-xs font-bold text-[#64748B]">#{cli.code}</span></p>
                        <p className="text-xs text-[#64748B]">Cel: {cli.phone} · Sellos: <strong className="text-[#E65127]">{cli.stamps}/{MAX_STAMPS}</strong> · Canjes: {cli.redeemed_count}</p>
                        {cli.invited_by && <p className="text-[11px] font-bold text-[#16A34A]">Referido por código #{cli.invited_by} {cli.invited_by_name ? `(${cli.invited_by_name})` : ''}</p>}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" disabled={busy || cli.stamps <= 0} onClick={(e) => { e.stopPropagation(); handleStamp(cli, -1); }} className="w-8 h-8 rounded-xl bg-white border flex items-center justify-center disabled:opacity-40 cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
                      <button type="button" disabled={busy || cli.stamps >= MAX_STAMPS} onClick={(e) => { e.stopPropagation(); handleStamp(cli, 1); }} className="px-3 h-8 rounded-xl bg-[#0A2239] hover:bg-[#E65127] text-white text-xs font-extrabold disabled:opacity-40 cursor-pointer flex items-center gap-1"><Plus className="w-3.5 h-3.5" /> +1 Sello</button>
                      <button type="button" disabled={busy || cli.stamps >= MAX_STAMPS} onClick={(e) => { e.stopPropagation(); handleStamp(cli, 2, true); }} className="px-3 h-8 rounded-xl bg-[#F59E0B] text-[#06182B] text-xs font-black disabled:opacity-40 cursor-pointer">+2 Referido</button>
                      {cli.stamps >= MAX_STAMPS && (
                        <button type="button" disabled={busy} onClick={(e) => { e.stopPropagation(); handleRedeem(cli); }} className="px-3 h-8 rounded-xl bg-[#16A34A] text-white text-xs font-black cursor-pointer flex items-center gap-1"><Gift className="w-3.5 h-3.5" /> Canjear Premio</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT: Live Screenshot-Ready Card of Selected Customer */}
        <div className="lg:col-span-5">
          {activeCard ? (
            <div className="rounded-[32px] bg-gradient-to-br from-[#081726] via-[#0F243B] to-[#1A3552] text-white p-6 shadow-2xl border-2 border-[#F59E0B]/50">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <img src={IMAGES.mascot} alt={RESTAURANT.name} className="w-11 h-11 rounded-2xl object-cover ring-2 ring-[#FCD34D]" />
                  <div>
                    <p className="font-black text-base leading-tight">{RESTAURANT.name}</p>
                    <p className="text-[10px] uppercase tracking-widest text-[#FCD34D] font-bold">Tarjeta Oficial de Sellos</p>
                  </div>
                </div>
                <span className="font-black text-2xl text-[#FCD34D] tabular-nums">{activeCard.stamps}/{MAX_STAMPS}</span>
              </div>
              <div className="grid grid-cols-6 gap-2 mb-5">
                {Array.from({ length: MAX_STAMPS }).map((_, idx) => {
                  const filled = idx < activeCard.stamps;
                  return (
                    <div key={idx} className={`aspect-square rounded-xl border-2 flex items-center justify-center ${filled ? 'bg-gradient-to-br from-[#FBBF24] to-[#F59E0B] border-[#FEF08A] text-[#06182B]' : 'bg-white/5 border-dashed border-white/25 text-white/40'}`}>
                      {filled ? <Star className="w-5 h-5 fill-current" /> : idx === MAX_STAMPS - 1 ? <Gift className="w-4 h-4 text-[#FCD34D]" /> : <span className="text-[11px] font-black">{idx + 1}</span>}
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-3.5 pt-4 border-t border-white/15">
                <QrBadge value={`BC-${activeCard.phone}-${activeCard.code}`} size={80} />
                <div>
                  <p className="font-black text-lg leading-tight">{activeCard.name}</p>
                  <p className="text-xs text-[#FCD34D] font-bold">#{activeCard.code} · {activeCard.phone}</p>
                  <p className="text-[11px] text-white/80 mt-1">
                    {activeCard.stamps >= MAX_STAMPS
                      ? '¡GANASTE 1 DÚO CON POTA + CHICHA GRATIS O S/ 15 DSCTO.!'
                      : 'Premio al #6: Dúo con Pota + Chicha GRATIS o S/ 15 dscto.'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-8 border border-[#0A2239]/10 text-center text-sm text-[#64748B]">
              Selecciona o registra un cliente para ver su tarjeta oficial aquí.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
