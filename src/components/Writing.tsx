import type { Post, Profile } from '@/content/types';

function Row({ post, labels }: { post: Post; labels: Profile['labels'] }) {
  return (
    <li className="post">
      <div className="post-text">
        <h3 className="post-title">
          {/* HOME-AC-16: a link only when the post has a URL (no #writing self-links, RQ-04). */}
          {post.url ? <a href={post.url}>{post.title}</a> : post.title}
        </h3>
        <p className="post-subtitle">{post.subtitle}</p>
      </div>
      {post.status === 'published' ? null : <span className="post-status">{labels.postStatus[post.status]}</span>}
    </li>
  );
}

// HOME-AC-16: the section keeps its id and h2 with 0 visible posts, and shows the empty-state line.
export function Writing({
  posts,
  section,
  labels,
}: {
  posts: readonly Post[];
  section: Profile['sections']['writing'];
  labels: Profile['labels'];
}) {
  return (
    <section id="writing" aria-labelledby="writing-title" className="section wrap split">
      <header className="split-head stack-sm">
        <h2 id="writing-title" className="section-title">
          {section.title}
        </h2>
        <p className="section-intro">{section.intro}</p>
      </header>
      {posts.length > 0 ? (
        <ul className="posts split-body">
          {posts.map((p) => (
            <Row key={p.slug} post={p} labels={labels} />
          ))}
        </ul>
      ) : (
        <p className="split-body">{section.empty}</p>
      )}
    </section>
  );
}
