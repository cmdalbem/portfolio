const React = require('react')
const { ENTRANCE_SCRIPT } = require('./src/components/entrance')

// Hides the homepage before its first paint, so the entrance can bring it in
exports.onRenderBody = ({ setHeadComponents }) => {
  setHeadComponents([
    React.createElement('script', {
      key: 'entrance',
      dangerouslySetInnerHTML: { __html: ENTRANCE_SCRIPT },
    }),
  ])
}
