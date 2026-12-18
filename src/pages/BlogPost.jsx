import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { formatPostDate, getBlogPost } from '../data/blog';
import { sectionReveal } from '../utils/motion';
import { RESERVATION_PROMPT, whatsappUrl } from '../utils/whatsapp';
import { BlogButtons, Linked } from '../components/BlogBits';
import NotFound from './NotFound';

// Post text is rendered as plain React text only (never as HTML), so nothing in a post file can inject markup.
const BlogPost = () => {
  const { slug } = useParams();
  const post = getBlogPost(slug);
  if (!post) return <NotFound />;

  return (
    <main className="page" id="main-content">
      <article className="section bg-black">
        <div className="blog-post">
          <motion.header {...sectionReveal}>
            <p className="label-gold" style={{ marginBottom: '1rem' }}>
              {post.heroTitle}
            </p>
            <h1 className="h1" style={{ fontSize: 'clamp(1.75rem, 5vw, 2.75rem)', marginBottom: '1rem' }}>
              {post.title}
            </h1>
            <time className="blog-post__date" dateTime={post.datePublished}>
              {formatPostDate(post.datePublished)}
            </time>
          </motion.header>

          <img className="blog-post__img" src={post.image} alt={post.imageAlt} fetchPriority="high" />

          {post.sections.map((section, i) => (
            <section key={i} className="blog-post__section">
              <h2 className="h2 blog-post__heading">{section.heading}</h2>
              {section.paragraphs.map((text, j) => (
                <p key={j}><Linked text={text} /></p>
              ))}
              {section.list && (
                <ul className="blog-post__list">
                  {section.list.map((item, j) => (
                    <li key={j}><Linked text={item} /></li>
                  ))}
                </ul>
              )}
              <BlogButtons buttons={section.buttons} />
            </section>
          ))}

          <div className="blog-post__actions">
            <a
              href={whatsappUrl(RESERVATION_PROMPT)}
              className="btn btn-gold"
              target="_blank"
              rel="noopener noreferrer"
            >
              Book Now
            </a>
            <Link to="/blog" className="btn btn-outline">
              All posts
            </Link>
          </div>
        </div>
      </article>
    </main>
  );
};

export default BlogPost;
