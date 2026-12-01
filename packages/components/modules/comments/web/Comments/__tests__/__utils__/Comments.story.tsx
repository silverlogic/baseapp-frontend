import { FC, useMemo } from 'react'

import { createTestEnvironment } from '@baseapp-frontend/graphql'

import { AppRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime'
import { PathnameContext } from 'next/dist/shared/lib/hooks-client-context.shared-runtime'

import {
  commentDeleteMockData,
  commentEditMockData,
  commentReportTypesMockData,
  commentsNextPageMockData,
  commentsTestMockData,
  commentsWithElevenRepliesMockData,
  commentsWithNextPageMockData,
  commentsWithOwnCommentMockData,
  likeACommentMockData,
  pinACommentMockData,
  replytoCommentMockData,
  replytoCommentWithElevenRepliesMockData,
  reportACommentMockData,
  secondPageOfRepliesCommentWithElevenRepliesMockData,
  thirdPageOfRepliesCommentWithElevenRepliesMockData,
  unlikeACommentMockData,
  unpinACommentMockData,
} from '../__mocks__/requests'
import { commentCreateResolver, commentReplyResolver } from '../__mocks__/resolvers'
import CommentsForTesting from './CommentsForTesting'

/**
 * Stories for the Playwright component-testing gallery.
 *
 * The spec runs in Node, so the Relay environment is created here in the browser
 * and every resolution point the spec needs is exposed on
 * `window.__commentsControls` for it to trigger via `page.evaluate()`. The key is
 * namespaced per component: two stories declaring the same key with different
 * shapes is a collision only `tsc` catches.
 * All resolvers are built for every story — they are closures, so the unused
 * ones cost nothing and the surface stays uniformly typed.
 */
export interface CommentsControls {
  resolveCommentCreate: () => void
  resolveCommentReply: () => void
  resolveLike: () => void
  resolveUnlike: () => void
  resolveReplyTo: () => void
  resolvePin: () => void
  resolveUnpin: () => void
  resolveEdit: () => void
  resolveDelete: () => void
  resolveNextPage: () => void
  resolveElevenReplies: () => void
  resolveSecondPageOfReplies: () => void
  resolveThirdPageOfReplies: () => void
  resolveReportTypes: () => void
  resolveReportCreate: () => void
  /** Name and variables of the most recent pending operation, for asserting what was sent. */
  getMostRecentOperation: () => { name: string; variables: Record<string, unknown> }
}

declare global {
  interface Window {
    __commentsControls: CommentsControls
  }
}

const noop = () => {}

const routerMock = {
  push: noop,
  back: noop,
  forward: noop,
  refresh: noop,
  replace: noop,
  prefetch: noop,
}

type TestEnvironment = ReturnType<typeof createTestEnvironment>

const makeControls = ({
  environment,
  resolveMostRecentOperation,
}: TestEnvironment): CommentsControls => ({
  resolveCommentCreate: () => resolveMostRecentOperation({ mockResolvers: commentCreateResolver }),
  resolveCommentReply: () => resolveMostRecentOperation({ mockResolvers: commentReplyResolver }),
  resolveLike: () => resolveMostRecentOperation({ data: likeACommentMockData }),
  resolveUnlike: () => resolveMostRecentOperation({ data: unlikeACommentMockData }),
  resolveReplyTo: () => resolveMostRecentOperation({ data: replytoCommentMockData }),
  resolvePin: () => resolveMostRecentOperation({ data: pinACommentMockData }),
  resolveUnpin: () => resolveMostRecentOperation({ data: unpinACommentMockData }),
  resolveEdit: () => resolveMostRecentOperation({ data: commentEditMockData }),
  resolveDelete: () => resolveMostRecentOperation({ data: commentDeleteMockData }),
  resolveNextPage: () => resolveMostRecentOperation({ data: commentsNextPageMockData }),
  resolveElevenReplies: () =>
    resolveMostRecentOperation({ data: replytoCommentWithElevenRepliesMockData }),
  resolveSecondPageOfReplies: () =>
    resolveMostRecentOperation({ data: secondPageOfRepliesCommentWithElevenRepliesMockData }),
  resolveThirdPageOfReplies: () =>
    resolveMostRecentOperation({ data: thirdPageOfRepliesCommentWithElevenRepliesMockData }),
  resolveReportTypes: () => resolveMostRecentOperation({ data: commentReportTypesMockData }),
  resolveReportCreate: () => resolveMostRecentOperation({ data: reportACommentMockData }),
  getMostRecentOperation: () => {
    const { request } = environment.mock.getMostRecentOperation()
    return { name: request.node.operation.name, variables: request.variables }
  },
})

/** Seeds the initial `CommentsForTestingQuery` and installs the control bridge. */
const useSeededEnvironment = (data: unknown) =>
  useMemo(() => {
    const testEnvironment = createTestEnvironment()

    testEnvironment.queueOperationResolver({
      queryName: 'CommentsForTestingQuery',
      data,
    })

    window.__commentsControls = makeControls(testEnvironment)

    return testEnvironment.environment
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

const Scenario: FC<{ data: unknown }> = ({ data }) => {
  const environment = useSeededEnvironment(data)

  return (
    <PathnameContext.Provider value="/mock-path">
      <AppRouterContext.Provider value={routerMock as any}>
        <CommentsForTesting environment={environment} />
      </AppRouterContext.Provider>
    </PathnameContext.Provider>
  )
}

export const Default = () => <Scenario data={commentsTestMockData} />

/** Ten comments behind a paginated connection — drives the infinite-scroll test. */
export const WithNextPage = () => <Scenario data={commentsWithNextPageMockData} />

/** A comment with eleven replies — drives the paginated-replies test. */
export const WithElevenReplies = () => <Scenario data={commentsWithElevenRepliesMockData} />

/** The user wrote "This is a pinned comment.", so the backend denies reporting it. */
export const WithOwnComment = () => <Scenario data={commentsWithOwnCommentMockData} />
