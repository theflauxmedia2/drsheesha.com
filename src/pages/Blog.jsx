import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { blogPosts, formatPostDate, postPath } from '../data/blog';
import { sectionReveal, staggerContainer, staggerChild } from '../utils/motion';
import { RESERVATION_PROMPT, whatsappUrl } from '../utils/whatsapp';

const Blog = () => (
  <main className="page" id="main-content">
    <section className="section bg-black">
      <div className="section-inner">
        <motion.div {...sectionReveal}>
          <p className="label-gold" style={{ marginBottom: '1rem' }}>
            From the Lounge
          </p>
          <h1 className="h1" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', marginBottom: '1.25rem' }}>
            Blog
          </h1>
          <p style={{ maxWidth: '680px', color: 'var(--smoke-dim)' }}>
            {blogPosts.length
              ? 'Sheesha, food and late nights at Dr. Sheesha in Al Karama, Dubai.'
              : 'Our first stories from the lounge are on their way. Check back soon.'}
          </p>
          {/* WHY: with no posts yet, give the visitor the one thing they can do here. */}
          {!blogPosts.length && (
            <a
              href={whatsappUrl(RESERVATION_PROMPT)}
              className="btn btn-gold"
              style={{ marginTop: '2rem' }}
              target="_blank"
              rel="noopener noreferrer"
            >
              Book Now
            </a>
          )}
        </motion.div>

        {blogPosts.length > 0 && (
          <motion.ul
            className="blog-list"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {blogPosts.map((post) => (
              <motion.li key={post.slug} className="blog-card" variants={staggerChild}>
                <Link to={postPath(post)} className="blog-card__link">
                  <img className="blog-card__img" src={post.image} alt={post.imageAlt} loading="lazy" />
                  <div className="blog-card__body">
                    <time className="label-gold" dateTime={post.datePublished}>
                      {formatPostDate(post.datePublished)}
                    </time>
                    <h2 className="blog-card__title">{post.title}</h2>
                    <p className="blog-card__desc">{post.description}</p>
                    <span className="blog-card__more">Read more</span>
                  </div>
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </div>
    </section>
  </main>
);

export default Blog;
