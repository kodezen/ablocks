const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );
const TerserPlugin = require( 'terser-webpack-plugin' );
const postcss = require( 'postcss' );
const cssnano = require( 'cssnano' );
const CopyPlugin = require( 'copy-webpack-plugin' );
const path = require( 'path' );
const { readFileSync, existsSync } = require( 'fs' );
const { dirname, extname, join, sep } = require( 'path' );
const { sync: glob } = require( 'fast-glob' );
const { fromProjectRoot } = require( '@wordpress/scripts/utils/file' );
const blockLists = require( './blockLists' );

async function getWebpackConfig() {
	const chalk = ( await import( 'chalk' ) ).default;

	function getWebpackEntryPoints() {
		const blockMetadataFiles = glob( '**/block.json', {
			absolute: true,
			cwd: fromProjectRoot( 'src' ),
		} );

		if ( blockMetadataFiles.length > 0 ) {
			const srcDirectory = fromProjectRoot( 'src' + sep );
			const entryPoints = blockMetadataFiles.reduce(
				( accumulator, blockMetadataFile ) => {
					try {
						const { editorScript, script, viewScript } = JSON.parse(
							readFileSync( blockMetadataFile )
						);
						[ editorScript, script, viewScript ]
							.flat()
							.filter(
								( value ) =>
									value && value.startsWith( 'file:' )
							)
							.forEach( ( value ) => {
								const filepath = join(
									dirname( blockMetadataFile ),
									value.replace( 'file:', '' )
								);

								if ( ! filepath.startsWith( srcDirectory ) ) {
									// eslint-disable-next-line
									console.log(
										chalk.yellow(
											`Skipping "${ value.replace(
												'file:',
												''
											) }" listed in "${ blockMetadataFile.replace(
												fromProjectRoot( sep ),
												''
											) }". File is located outside of the "${ fromProjectRoot(
												'src'
											) }" directory.`
										)
									);
									return;
								}
								const entryName = filepath
									.replace( extname( filepath ), '' )
									.replace( srcDirectory, '' )
									.replace( /\\/g, '/' );

								const [ entryFilepath ] = glob(
									`${ entryName }.[jt]s?(x)`,
									{
										absolute: true,
										cwd: fromProjectRoot( 'src' ),
									}
								);

								if ( ! entryFilepath ) {
									// eslint-disable-next-line
									console.log(
										chalk.yellow(
											`Skipping "${ value.replace(
												'file:',
												''
											) }" listed in "${ blockMetadataFile.replace(
												fromProjectRoot( sep ),
												''
											) }". File does not exist in the "${ fromProjectRoot(
												'src'
											) }" directory.`
										)
									);
									return;
								}
								accumulator[ entryName ] = entryFilepath;
							} );
						return accumulator;
					} catch ( error ) {
						// eslint-disable-next-line
						console.log(
							chalk.yellow(
								`Skipping "${ blockMetadataFile.replace(
									fromProjectRoot( sep ),
									''
								) }" due to malformed JSON.`
							)
						);
						return accumulator;
					}
				},
				{}
			);

			if ( Object.keys( entryPoints ).length > 0 ) {
				return {
					...entryPoints,
					blocks: path.resolve( __dirname, 'src/blocks.js' ),
				};
			}
		}
		return {
			blocks: path.resolve( __dirname, 'src/blocks.js' ),
		};
	}

	const config = {
		...defaultConfig,
		cache: {
			type: 'filesystem',
			allowCollectingMemory: true,
			compression: 'gzip',
			buildDependencies: {
				config: [ __filename ], // invalidate cache when config changes
			},
			//cacheDirectory: path.resolve(__dirname, 'node_modules/.cache'),
		},
		entry: {
			...getWebpackEntryPoints(),
			dashboard: path.resolve( __dirname, 'src/dashboard.js' ),
			'blocks-common': path.resolve( __dirname, 'src/blocks-common.js' ),
			'demo-import': path.resolve( __dirname, 'src/demo-import.js' ),
			// The cookie-consent banner is its own bundle: it is vanilla, it
			// must stay small, and it is the one script a consent manager can
			// never gate — so it cannot ride along with anything else.
			'cookie-consent': path.resolve(
				__dirname,
				'src/cookie-consent/index.js'
			),
		},
		output: {
			...defaultConfig.output,
			path: path.resolve( __dirname, 'assets/build' ),
		},
		// The same minifier and options wp-scripts uses, plus a line-length cap.
		// Minified output is otherwise one line per module group, and blocks.js
		// had a single 1.8MB line: the WordPress.org automated security review
		// cannot read a line that large and holds the release for manual review.
		// Wrapping changes only where line breaks fall, not the code.
		optimization: {
			...defaultConfig.optimization,
			minimizer: [
				new TerserPlugin( {
					parallel: true,
					terserOptions: {
						output: {
							comments: /translators:/i,
							max_line_len: 1000,
						},
						compress: {
							passes: 2,
						},
						mangle: {
							reserved: [ '__', '_n', '_nx', '_x' ],
						},
					},
					extractComments: false,
				} ),
			],
		},
		module: {
			...defaultConfig.module,
			// Large JSON imports (the icon libraries, ~1.1MB) are inlined by
			// default as one `JSON.parse('…')` string — a single line the
			// minifier cannot wrap. As a plain object literal the line cap in
			// `optimization` applies to it like any other code.
			generator: {
				...( defaultConfig.module?.generator || {} ),
				json: { JSONParse: false },
			},
			// wp-scripts emits assets as `images/[name].[hash][ext]`, so a
			// dependency's own filename lands in the plugin verbatim —
			// leaflet-fullscreen ships `fullscreen@2x.png`, and Plugin Check
			// rejects any shipped path with a special character in it. The name
			// cannot be fixed at source (it comes from node_modules), so
			// sanitize it on the way out.
			rules: ( defaultConfig.module?.rules || [] ).map( ( rule ) => {
				const template = rule?.generator?.filename;
				if ( typeof template !== 'string' ) {
					return rule;
				}
				const [ dir ] = template.split( '[name]' );
				return {
					...rule,
					generator: {
						...rule.generator,
						filename: ( pathData ) => {
							const base = path.basename(
								pathData.filename || '',
								path.extname( pathData.filename || '' )
							);
							const safe = base.replace(
								/[^A-Za-z0-9._-]/g,
								'-'
							);
							return `${ dir }${ safe }.[hash:8][ext]`;
						},
					},
				};
			} ),
		},
		resolve: {
			alias: {
				...defaultConfig.resolve.alias,
				'@BuildBlocks': path.resolve(
					__dirname,
					'./assets/build/blocks/'
				),
				'@Addons': path.resolve( __dirname, 'src/addons/' ),
				'@Blocks': path.resolve( __dirname, 'src/blocks/' ),
				'@Components': path.resolve( __dirname, 'src/components/' ),
				'@Dashboard': path.resolve( __dirname, 'src/dashboard/' ),
				'@Controls': path.resolve( __dirname, 'src/controls/' ),
				'@Utils': path.resolve( __dirname, 'src/utils/' ),
				'@Global': path.resolve( __dirname, 'src/global/' ),
				'@Toolbar': path.resolve( __dirname, 'src/toolbar/' ),
				'@BlocksCommon': path.resolve(
					__dirname,
					'src/blocks-common/'
				),
			},
		},
		plugins: [
			...defaultConfig.plugins,
			new CopyPlugin( {
				patterns: blockLists
					.map( ( blockName ) => {
						const fromPath = path.resolve(
							__dirname,
							`src/blocks/${ blockName }/style.css`
						);
						if ( existsSync( fromPath ) ) {
							return {
								from: fromPath,
								to: path.resolve(
									__dirname,
									'assets/build/blocks',
									blockName
								),
								transform( content ) {
									return postcss( [ cssnano ] )
										.process( content, { from: undefined } )
										.then( ( result ) => result.css );
								},
							};
						}
						return null;
					} )
					.filter( Boolean ),
			} ),
		],
	};

	return config;
}

module.exports = getWebpackConfig();
