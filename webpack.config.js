const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const CompressionPlugin = require('compression-webpack-plugin');

module.exports = {
    entry: './src/index.js',
    output: {
        filename: 'bundle.js',
        path: path.resolve(__dirname, 'dist'),
        clean: true // clean /dist before each build
    },
    mode: 'production',
    module: {
        rules: [
            {
                test: /\.m?js$/,
                include: [
                    path.resolve(__dirname, 'src'),
                    path.resolve(__dirname, 'node_modules/phaser')
                ],
                use: {
                    loader: 'babel-loader',
                    options: {
                        presets: ['@babel/preset-env'],
                    },
                },
            }
        ]
    },
    plugins: [
        // Generates dist/index.html automatically
        new HtmlWebpackPlugin({
            template: './src/index.html'
        }),

        // Copies everything from src/assets -> dist/assets
        // (You can skip this if your asset packer produces final assets in dist)
        new CopyWebpackPlugin({
            patterns: [
                { from: 'src/assets', to: 'assets' }
            ]
        }),

        // Brotli-compress only JS files
        new CompressionPlugin({
            filename: '[path][base].br',        // e.g. dist/bundle.js -> dist/bundle.js.br
            algorithm: 'brotliCompress',
            test: /\.js$/,                      // ONLY .js files
            compressionOptions: { level: 11 },  // max compression
            threshold: 0,                       // compress all .js files, no size threshold
            minRatio: 1                         // compress even if it's barely smaller
        })
    ],
    devServer: {
        static: path.join(__dirname, 'dist'),
        port: 8080,
        open: true
    }
};
