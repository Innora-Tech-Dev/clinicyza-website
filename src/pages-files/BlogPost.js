import ArticleMain from "@/components/blog/article/ArticleMain";

/** Blog article view — rendered by app/(website)/blog/[slug]/page.js */
export default function BlogPost(props) {
  return <ArticleMain {...props} />;
}
