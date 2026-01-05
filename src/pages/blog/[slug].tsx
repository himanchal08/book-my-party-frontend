import React from 'react';
import { Layout } from '@/components';
import { GetStaticPaths, GetStaticProps } from 'next';
import { postService } from '@/services/post.service';
import { _Object } from '@/utils/types';
import PostTemplate from '@/templates/post';

export const getStaticPaths: GetStaticPaths = async () => {
	try {
		const data: _Object = await postService.getAllPosts();

		const paths = data?.map((item: _Object) => ({ params: { slug: item.slug } }));

		return {
			paths,
			fallback: false // or true / blocking depending on your requirement
		};
	} catch (error) {
		console.error('Error in getStaticPaths:', error);
		return {
			paths: [],
			fallback: false
		};
	}
};

export const getStaticProps: GetStaticProps = async ({ params }: _Object) => {
	try {
		const data = await postService.getPostBySlug(params.slug);

		if (!data) {
			return {
				notFound: true
			};
		}

		return {
			props: {
				args: data
			}
		};
	} catch (error) {
		console.error('Error in getStaticProps:', error);
		return {
			notFound: true
		};
	}
};

const BlogDetails = (props: _Object) => {
	return (
		<Layout {...props}>
			<PostTemplate args={props.args} type="link" />
		</Layout>
	)
}

export default BlogDetails