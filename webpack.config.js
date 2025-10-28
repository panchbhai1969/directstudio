const path = require('path');

module.exports = {
  // Other configurations
  module: {
    rules: [
      {
        test: /\.node$/,
        use: 'node-loader', // Use the node-loader for .node files
      },
      // Other rules
    ],
  },
  externals: {
    sharp: 'commonjs sharp', // Treat sharp as an external dependency
  },
  resolve: {
    extensions: ['.js', '.ts', '.node'], // Add .node to the extensions
  },
};
