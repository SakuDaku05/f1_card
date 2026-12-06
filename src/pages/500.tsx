import Layout from '@/components/Layout'
import ErrorState from '@/components/ErrorState'

export default function ServerError() {
  return (
    <Layout title="Red flag">
      <ErrorState status={500} message="Something broke in the pits. Give it a moment and try again." />
    </Layout>
  )
}
