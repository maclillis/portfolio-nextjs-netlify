import { useState, useRef, useCallback, useEffect } from 'react';
import { client } from '../sanity/lib/client';

const POSTS_PER_PAGE = 3;

async function fetchPosts(query, start = 0, end = POSTS_PER_PAGE) {
  const paginatedQuery = `${query} [${start}...${end}]`;
  return client.fetch(paginatedQuery);
}

export function useLazyLoadPosts(initialPosts, total, baseQuery) {
  const [posts, setPosts] = useState(initialPosts);
  const [loading, setLoading] = useState(false);
  const observer = useRef();
  // A ref (not state) guards against the observer firing again before the previous fetch is done,
  // which used to append the same posts twice.
  const loadingRef = useRef(false);
  const postsRef = useRef(posts);
  useEffect(() => {
    postsRef.current = posts;
  }, [posts]);

  const loadMorePosts = useCallback(async () => {
    if (loadingRef.current || postsRef.current.length >= total) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const start = postsRef.current.length;
      const newPosts = await fetchPosts(baseQuery, start, start + POSTS_PER_PAGE);
      setPosts((prevPosts) => [...prevPosts, ...newPosts]);
    } catch (error) {
      console.error('Could not load more posts:', error);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [baseQuery, total]);

  const lastPostRef = useCallback((node) => {
    if (observer.current) observer.current.disconnect();
    if (!node) return;
    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        loadMorePosts();
      }
    });
    observer.current.observe(node);
  }, [loadMorePosts]);

  return {
    posts,
    loading,
    lastPostRef,
  };
}
