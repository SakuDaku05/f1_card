import Layout from '@/components/Layout'
import ErrorState from '@/components/ErrorState'

export default function NotFound() {
  return (
    <Layout title="Page not found">
      <ErrorState status={404} message="That page took a wrong turn at the chicane." />
    </Layout>
  )
}
