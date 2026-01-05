/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable quotes */
import React from 'react'

import { GetStaticPaths } from 'next'

import { _Object } from '@/utils/types'
import { pageService } from '@/services/page.service'
import PageTemplate from '@/templates/page'
import { Breadcrumb, Layout, PageBuilder, SEOHead } from '@/components'

// export const getStaticPaths: GetStaticPaths = async () => {
// 	try {
// 		const data = await pageService.getAllPages();
// 		console.log("Fetched data:", data); // Log the data to check its structure
// 		const paths = data?.map((item: _Object) => ({ params: { slug: item?.slug } })) || [];

// 		return {
// 			paths,
// 			fallback: false
// 		};
// 	} catch (error) {
// 		console.error('Error fetching pages for getStaticPaths:', error);
// 		return {
// 			paths: [],
// 			fallback: false
// 		};
// 	}
// };

// export const getStaticProps = async ({ params }: { params: { slug: string } }) => {
// 	try {
// 		const page = await pageService?.getPageBySlug(params?.slug) || {};
// 		const pageBuilder = await pageService.getPageBuilderElements(`/${params?.slug}`) || {};

// 		return {
// 			props: {
// 				page,
// 				pageBuilder
// 			}
// 		};
// 	} catch (error) {
// 		console.error('Error fetching page or page builder data:', error);
// 		return {
// 			props: {
// 				page: {},
// 				pageBuilder: {}
// 			}
// 		};
// 	}
// };

// Debuging here
export const getStaticPaths: GetStaticPaths = async () => {
	console.log("✅ getStaticPaths is running...");

	try {
		const data = await pageService.getAllPages();

		// Ensure data is valid
		if (!data || !Array.isArray(data) || data.length === 0) {
			console.error("❌ No data received from getAllPages!");
			return { paths: [], fallback: false }; // Required for static export
		}

		const paths = data.map((item: { slug: string }) => ({
			params: { slug: item.slug } // Ensure slug exists
		}));

		console.log("✅ Paths generated for getStaticPaths:", paths);

		return {
			paths,
			fallback: false // Required for static export
		};
	} catch (error) {
		console.error("❌ Error in getStaticPaths:", error);
		return {
			paths: [],
			fallback: false // Required for static export
		};
	}
};

export const getStaticProps: GetStaticProps = async ({ params }) => {
	console.log("✅ getStaticProps is running. Params received:", params);

	if (!params?.slug) {
		console.error("❌ Missing slug in getStaticProps!");
		return { notFound: true };
	}

	try {
		const page = await pageService.getPageBySlug(params.slug);

		// If no page is found, return 404
		if (!page) {
			console.error(`❌ No page found for slug: ${params.slug}`);
			return { notFound: true };
		}

		console.log("🟢 Page data received:", JSON.stringify(page, null, 2));

		const pageBuilder = await pageService.getPageBuilderElements(`/${params.slug}`) || {};

		return {
			props: { page, pageBuilder }
		};
	} catch (error) {
		console.error("❌ Error in getStaticProps:", error);
		return { notFound: true }; // Ensures missing pages don't break the build
	}
};

const Page = (props: _Object) => {
	return (
		<>
			<Layout {...props}>
				<SEOHead seo={props.page.seo} />
				<section className="page-content-hero">
					<div className="container">
						<div className="row">
							<div className="col">
								<h1>
									{props?.page?.title || ''}
								</h1>
							</div>
						</div>
					</div>
				</section>
				<Breadcrumb
					data={
						[
							{
								label: props?.page.title,
								target: ''
							}
						]
					}
				/>
				{/* <h1>This is Content of the page</h1> */}
				{console.log("Props received in component:", props)}
				<PageTemplate args={props.page} />
				<PageBuilder props={props.pageBuilder} />
			</Layout>
			{/* <h1>Hello world testing</h1> */}
		</>

	)
}

export default Page
