import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Empty } from '@/components/common/ui'
import { useDesign } from '@/hooks'

export default function NotFound({ bare = false }: { bare?: boolean }) {
  const design = useDesign()
  return (
    <div className="container-x py-20" data-design={bare ? 'royal' : undefined}>
      <Empty icon={<Compass size={28} />} title="404 — Page not found" text="The page you're looking for doesn't exist or has moved."
        action={<div className="flex gap-3 justify-center"><Link className="btn btn-primary" to={bare ? '/' : `/${design}`}>{bare ? 'Design preview' : 'Go home'}</Link>{!bare && <Link className="btn btn-outline" to={`/${design}/shop`}>Browse shop</Link>}</div>} />
    </div>
  )
}
