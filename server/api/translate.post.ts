export default defineEventHandler(async (event) => {
  const { source, target, query } = (await readBody(event)) ?? {};
  return translate(source, target, query);
});
