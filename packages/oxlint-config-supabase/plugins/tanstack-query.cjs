const tanstackQuery = require('@tanstack/eslint-plugin-query')

module.exports = tanstackQuery.default ?? tanstackQuery.plugin ?? tanstackQuery
