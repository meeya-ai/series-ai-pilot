// webpack.config.js
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const RenameAssetsPlugin = require('./plugins/RenameAssetsPlugin');

module.exports = (env, argv) => {
    const isProduction = argv.mode === 'production';

    return {
        entry: './src/index.js',
        output: {
            filename: 'bundle.js',
            path: path.resolve(__dirname, 'dist'),
            clean: true
        },
        mode: argv.mode, // "production" or "development"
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
                            presets: ['@babel/preset-env']
                        }
                    }
                }
            ]
        },
        plugins: [
            new HtmlWebpackPlugin({
                template: './src/index.html'
            }),
            new CopyWebpackPlugin({
                patterns: [
                    // Copy entire assets folder including pack.json
                    { from: 'src/assets', to: 'assets' }
                ]
            }),
            // Only rename assets & update pack.json if production
            new RenameAssetsPlugin({ enabled: isProduction })
        ],
        devServer: {
            static: path.join(__dirname, 'dist'),
            port: 8080,
            open: true
        }
    };
};
