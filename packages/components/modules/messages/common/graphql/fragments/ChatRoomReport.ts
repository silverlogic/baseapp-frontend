import { graphql } from 'react-relay'

export const ChatRoomReportFragment = graphql`
  fragment ChatRoomReportFragment on ChatRoom {
    id
    canReport: hasPerm(perm: "report")
    myReport {
      id
    }
  }
`
