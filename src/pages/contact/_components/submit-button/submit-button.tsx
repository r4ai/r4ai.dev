import { type Component, omit } from "solid-js"

import { Button, type ButtonProps } from "@/components/ui"
import { cn } from "@/lib/utils"

export type SubmitButtonProps = ButtonProps & {
  submitting?: boolean
}

export const SubmitButton: Component<SubmitButtonProps> = (props) => {
  const rest = omit(props, "class", "disabled", "submitting")
  return (
    <Button
      disabled={props.disabled ?? props.submitting}
      class={cn("w-full", props.class)}
      type="submit"
      {...rest}
    >
      {props.submitting ? (
        <>
          <span class="i-lucide-loader-circle size-4 animate-spin" />
          <span class="ml-2">送信中</span>
        </>
      ) : (
        "送信"
      )}
    </Button>
  )
}
