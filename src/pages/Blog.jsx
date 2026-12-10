import PageHead from '../components/PageHead.jsx'

export default function Blog() {
  return (
    <>
      <PageHead sprite="floppy" label="world 4" title="Blog">
        notes on the things I take apart.
      </PageHead>
      <p>no save files found.</p>
      <p className="muted">nothing published yet. the first posts are still being written.</p>
    </>
  )
}
