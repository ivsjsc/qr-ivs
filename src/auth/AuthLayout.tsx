import { Link } from "react-router-dom"
import { ArrowLeft, ShieldCheck, Package } from "lucide-react"

interface AuthLayoutProps {
  title: string
  subtitle?: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="min-h-[calc(100vh-64px)] bg-white py-8">
      <div className="container-acf relative">
        <div className="mx-auto max-w-md">
          <div className="mb-4 flex justify-center">
            <a
              href="https://acfmart.vn"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-4 py-2 text-xs font-semibold text-neutral-700 shadow-sm transition-colors hover:border-brand-red-200 hover:text-brand-red-600"
            >
              <ArrowLeft size={14} />
              Trở lại Sàn (acfmart.vn)
            </a>
          </div>
          <div className="mb-6 flex justify-center">
            <Link to="/">
              <div className="flex items-center gap-2 text-xl font-bold text-brand-red-600">
                <Package size={24} />
                <span>QR Code ACF</span>
              </div>
            </Link>
          </div>

          <div className="card overflow-hidden rounded-xl border bg-white p-6 shadow-md md:p-8">
            <h1 className="text-2xl font-extrabold text-neutral-900">{title}</h1>
            {subtitle && (
              <p className="mt-1 text-sm text-neutral-600">{subtitle}</p>
            )}

            <div className="mt-6">{children}</div>
          </div>

          {footer && <div className="mt-4 text-center text-sm">{footer}</div>}

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-neutral-500">
            <ShieldCheck size={14} className="text-brand-gold-500" />
            <span>Bảo mật bởi IVS & Quỹ Chống Hàng Giả VN</span>
          </div>
        </div>
      </div>
    </div>
  )
}