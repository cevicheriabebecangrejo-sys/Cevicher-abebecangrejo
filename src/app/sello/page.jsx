import React from 'react';
import SelloOwnerClient from '../../components/SelloOwnerClient';

export const metadata = {
  title: 'Generador de Sellos',
  robots: { index: false, follow: false },
};

export default function SelloPage() {
  return <SelloOwnerClient />;
}
