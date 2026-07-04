import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

export default function PaymentResult() {
  const { status } = useParams();
  const success = status === 'success';

  return (
    <section className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="rounded-md border border-ink/10 bg-white p-8">
        {success ? <CheckCircle2 className="mx-auto h-12 w-12 text-moss" /> : <XCircle className="mx-auto h-12 w-12 text-red-600" />}
        <h1 className="mt-4 text-3xl font-black">Payment {success ? 'successful' : 'failed'}</h1>
        <p className="mt-2 text-ink/60">{success ? 'Your order is confirmed.' : 'Please try checkout again.'}</p>
        <Link to={success ? '/orders' : '/checkout'} className="btn-primary mt-6">{success ? 'View orders' : 'Return to checkout'}</Link>
      </div>
    </section>
  );
}
