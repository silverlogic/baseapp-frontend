import { graphql } from 'react-relay'

export const PostHeaderFragment = graphql`
  fragment PostHeaderFragment on ContentPost {
    id
    canReport: hasPerm(perm: "report")
    myReport {
      id
    }
  }
`
