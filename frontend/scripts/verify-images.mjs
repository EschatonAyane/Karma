const queries = ["AI", "NVIDIA", "Apple"];

for (const query of queries) {
  const res = await fetch(`http://localhost:3000/api/news?q=${encodeURIComponent(query)}`);
  const data = await res.json();
  const articles = data.articles ?? [];
  const withImage = articles.filter((a) => a.image);
  console.log(
    `${query}: status=${res.status} total=${articles.length} withImage=${withImage.length}`
  );
  if (withImage[0]) {
    console.log(`  sample image: ${withImage[0].image.slice(0, 80)}...`);
  }
}
