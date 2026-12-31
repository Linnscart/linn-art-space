// The page only exists while the section is switched on in "Show or hide sections"
export default { permalink: (data) => (data.sections.causes ? "/causes/" : false) };
