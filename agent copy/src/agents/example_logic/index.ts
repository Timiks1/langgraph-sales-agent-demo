import { randomUUID } from 'node:crypto'
import { AIMessage } from '@langchain/core/messages'
import { filterMessages } from '@repo/agents/utils'
import { last } from 'lodash-es'
import type { State } from '../../state'

export const name = 'example_logic'

const exampleLogic: (state: State) => () => Promise<AIMessage> = (state) => async () => {
  const humanMessages = filterMessages('human', state.messages)
  const lastMessage = last(humanMessages)
  const content = lastMessage!.content as string

  return new AIMessage({
    additional_kwargs: {
      structured_output: {
        last_user_message_length: content.length,
      },
    },
    content: '',
    id: randomUUID(),
    name,
  })
}

export default exampleLogic
