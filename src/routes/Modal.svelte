<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLDialogAttributes } from "svelte/elements";

  interface ModalProps {
    actions: Snippet;
    closedby?: NonNullable<HTMLDialogAttributes["closedby"]>;
    content: Snippet;
    dialog?: HTMLDialogElement;
    header: Snippet;
    onclose?: () => void;
  }

  let {
    actions,
    closedby = "any",
    content,
    dialog = $bindable(),
    header,
    onclose,
  }: ModalProps = $props();

  const headerId = $props.id();
</script>

<dialog bind:this={dialog} {closedby} {onclose} aria-labelledby={headerId}>
  <h2 id={headerId} class="header">{@render header()}</h2>

  {@render content()}

  <div class="actions">
    {@render actions()}
  </div>
</dialog>

<style>
  dialog[open] {
    width: 80%;
    max-width: 440px;
    margin: auto;
    padding: 32px;
    color: inherit;
    background-color: light-dark(white, #2a2a2a);

    border: none;

    &::backdrop {
      background-color: black;
      opacity: var(--backdrop-opacity, 0.5);
    }

    /* sheet */
    @media only screen and (max-width: 600px) {
      width: 100%;
      max-width: 100%;
      margin: auto 0 0 0;
    }
  }

  .header {
    margin-bottom: 10px;
  }

  .actions {
    margin-top: 16px;

    display: flex;
    flex-direction: column;
    gap: 6px;

    :global(button) {
      width: 100%;
      height: 2.4rem;
    }
  }
</style>
