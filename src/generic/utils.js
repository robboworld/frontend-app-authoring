import { isEmpty } from 'lodash';
import { getConfig } from '@edx/frontend-platform';

// Robbo: SITE_NAME is not set at build time (titles ended with « | »): take the runtime MFE config first,
// the same «РОББО» fallback as public/index.html.
export const getSiteName = () => {
  const name = getConfig().SITE_NAME || process.env.SITE_NAME;
  return name && name !== 'null' ? name : 'РОББО';
};

/**
 * Generate the string for the page <title>
 * @param {string} courseOrSectionName The name of the course, or the section of the MFE that the user is in currently
 * @param {string} pageName The name of the current page
 * @returns {string} The combined title
 */
const getPageHeadTitle = (courseOrSectionName, pageName) => {
  if (isEmpty(courseOrSectionName)) {
    return `${pageName} | ${getSiteName()}`;
  }
  return `${pageName} | ${courseOrSectionName} | ${getSiteName()}`;
};

export default getPageHeadTitle;
