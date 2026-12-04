import { Link } from 'react-router-dom'
import { Empty } from '@/components/common/ui'

export default function NotFound({ bare = false }: { bare?: boolean }) {
  return (
    <div className="container-x py-20" data-design={bare ? 'organic' : undefined}>
      <Empty icon={<span className="font-head text-2xl">404</span>} title="Page not found" text="The page you're looking for doesn't exist or has moved."
        action={<div className="flex gap-3 justify-center"><Link className="btn btn-primary" to="/">Go home</Link><Link className="btn btn-outline" to="/shop">Browse shop</Link></div>} />
    </div>
  )
}
