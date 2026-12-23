export default defineEventHandler((event) => {
  const { source, target, query } = getRouterParams(event);
  return translate(source, target, decodeURIComponent(query));
});
