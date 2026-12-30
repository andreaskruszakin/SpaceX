/** What the site needs to write React and Vue: the file of each element, and the kind and the property of its attributes. */
export const names = (elements) =>
  Object.fromEntries(
    elements.map(({ tag, module, attributes }) => [
      tag,
      { file: module.replace(/^components\//, '').replace(/\.js$/, ''), of: Object.fromEntries(attributes.filter((item) => item.property || !['string', 'enum'].includes(item.type)).map((item) => [item.name, [item.type, item.property ?? item.name]])) },
    ]),
  );
