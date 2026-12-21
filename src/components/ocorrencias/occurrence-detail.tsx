"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { LoadError } from "@/components/ocorrencias/list-states";
import { StatusBadge } from "@/components/ocorrencias/status-badge";
import type { ActionResult } from "@/lib/action-result";
import {
  ACTIVE_STATUSES,
  listPath,
  type Area,
  type OccurrenceStatus,
  type OccurrenceView,
} from "@/lib/domain";
import {
  authorName,
  CATEGORY_LABEL,
  formatCommentDateTime,
  formatListDate,
  formatOccurrenceCode,
  STATUS_LABEL,
} from "@/lib/format/display";
import { commentSchema, type CommentInput } from "@/lib/validation/schemas";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  EmptyContent,
} from "@/components/ui/empty";

const statusItems = ACTIVE_STATUSES.map((status) => ({
  value: status,
  label: STATUS_LABEL[status],
}));

export function OccurrenceDetailScreen({
  area,
  occurrenceId,
  initialData,
  loadAction,
  commentAction,
  removeCommentAction,
  cancelAction,
  statusAction,
}: {
  area: Area;
  occurrenceId: number | null;
  initialData?: OccurrenceView;
  loadAction: (id: number) => Promise<OccurrenceView>;
  commentAction: (input: {
    occurrenceId: number;
    body: string;
  }) => Promise<ActionResult<{ id: number }>>;
  removeCommentAction: (input: {
    commentId: number;
  }) => Promise<ActionResult<{ removed: boolean }>>;
  cancelAction: (input: {
    id: number;
  }) => Promise<ActionResult<{ status: OccurrenceStatus }>>;
  statusAction?: (input: {
    id: number;
    status: string;
  }) => Promise<ActionResult<{ status: OccurrenceStatus }>>;
}) {
  const queryClient = useQueryClient();
  const [commentFormKey, setCommentFormKey] = useState(0);
  const [commentRemoveMessage, setCommentRemoveMessage] = useState<string>();
  const query = useQuery({
    queryKey: ["occurrence", area, occurrenceId],
    queryFn: () => loadAction(occurrenceId ?? 0),
    initialData,
    enabled: occurrenceId !== null,
  });

  async function refresh() {
    await queryClient.invalidateQueries({
      queryKey: ["occurrence", area, occurrenceId],
    });
    await queryClient.invalidateQueries({ queryKey: ["occurrences", area] });
  }

  async function refreshAfterComment() {
    setCommentFormKey((key) => key + 1);
    await refresh();
  }

  if (occurrenceId === null || query.data?.kind === "missing") {
    return (
      <Empty className="border border-border bg-card">
        <EmptyHeader>
          <EmptyTitle>Esta ocorrência não existe</EmptyTitle>
        </EmptyHeader>
        <EmptyContent>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={listPath(area)} />}
          >
            Voltar à lista
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  if (query.isPending) return <Skeleton className="h-64 w-full" />;
  if (query.isError || !query.data) {
    return <LoadError onRetry={() => void query.refetch()} />;
  }

  const occurrence = query.data.occurrence;

  return (
    <article className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button
          variant="ghost"
          className="w-fit px-0"
          nativeButton={false}
          render={<Link href={listPath(area)} />}
        >
          Voltar à lista
        </Button>
        <p className="font-medium text-primary">
          {formatOccurrenceCode(occurrence.id)}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold md:text-3xl">
            {occurrence.title}
          </h1>
          <StatusBadge status={occurrence.status} />
        </div>
        <p className="text-sm text-muted-foreground">
          {CATEGORY_LABEL[occurrence.category]}, aberta em{" "}
          {formatListDate(occurrence.openedAt)}
        </p>
      </div>

      <section className="flex flex-col gap-4 rounded-[1rem] border border-border bg-card p-4 shadow-[0_2px_4px_rgba(0,0,0,0.05)]">
        <div>
          <h2 className="text-base font-semibold">Descrição</h2>
          <p className="mt-2 whitespace-pre-wrap">{occurrence.description}</p>
        </div>
        <Separator />
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted-foreground">Local</dt>
            <dd>{occurrence.location}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Autor</dt>
            <dd>{authorName(occurrence.author)}</dd>
            {occurrence.author.kind === "morador" ? (
              <dd className="text-sm text-muted-foreground">
                {occurrence.author.unit}
              </dd>
            ) : null}
          </div>
        </dl>
        <OccurrencePhoto
          url={occurrence.photoUrl}
          unavailable={occurrence.photoUnavailable}
        />
      </section>

      {statusAction && occurrence.canChangeStatus ? (
        <StatusControl
          occurrenceId={occurrence.id}
          status={occurrence.status}
          action={statusAction}
          onDone={refresh}
        />
      ) : null}

      {occurrence.canCancel ? (
        <CancelControl
          occurrenceId={occurrence.id}
          action={cancelAction}
          onDone={refresh}
        />
      ) : null}

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Comentários</h2>
        {occurrence.comments.length === 0 ? (
          <p className="text-muted-foreground">Ainda não há comentários.</p>
        ) : (
          <ol className="flex flex-col gap-3">
            {occurrence.comments.map((comment) => (
              <li
                key={comment.id}
                className="rounded-[1rem] border border-border bg-card p-4"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-medium">{authorName(comment.author)}</p>
                    {comment.author.kind === "morador" ? (
                      <p className="text-sm text-muted-foreground">
                        {comment.author.unit}
                      </p>
                    ) : null}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatCommentDateTime(comment.createdAt)}
                  </p>
                </div>
                <p className="mt-3 whitespace-pre-wrap">{comment.body}</p>
                {comment.canRemove ? (
                  <RemoveCommentButton
                    commentId={comment.id}
                    action={removeCommentAction}
                    onDone={refresh}
                    onRefuse={setCommentRemoveMessage}
                  />
                ) : null}
              </li>
            ))}
          </ol>
        )}
        {commentRemoveMessage ? (
          <p className="text-sm text-destructive">{commentRemoveMessage}</p>
        ) : null}
        {occurrence.canComment ? (
          <CommentForm
            key={commentFormKey}
            occurrenceId={occurrence.id}
            action={commentAction}
            onDone={refreshAfterComment}
          />
        ) : (
          <p>Não é possível comentar nesta ocorrência.</p>
        )}
      </section>
    </article>
  );
}

function OccurrencePhoto({
  url,
  unavailable,
}: {
  url: string | null;
  unavailable: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!url && !unavailable) return null;
  if (!url || failed || unavailable) {
    return (
      <p className="text-sm text-muted-foreground">A foto está indisponível.</p>
    );
  }
  return (
    <img
      src={url}
      alt="Foto da ocorrência"
      className="max-h-96 w-full rounded-[1rem] object-contain"
      onError={() => setFailed(true)}
    />
  );
}

function CommentForm({
  occurrenceId,
  action,
  onDone,
}: {
  occurrenceId: number;
  action: (input: {
    occurrenceId: number;
    body: string;
  }) => Promise<ActionResult<{ id: number }>>;
  onDone: () => Promise<void>;
}) {
  // React Compiler memoiza o formulário e impede o reset() de limpar o textarea.
  "use no memo";

  const [formError, setFormError] = useState<string>();
  const form = useForm<CommentInput>({
    resolver: zodResolver(commentSchema),
    defaultValues: { body: "" },
  });

  async function handleSubmit(values: CommentInput) {
    setFormError(undefined);
    const result = await action({ occurrenceId, body: values.body });
    if (!result.success) {
      setFormError(
        result.errors?.body?.[0] ??
          result.message ??
          "Não foi possível publicar o comentário."
      );
      return;
    }
    form.reset({ body: "" });
    await onDone();
  }

  const pending = form.formState.isSubmitting;

  return (
    <form
      onSubmit={form.handleSubmit(handleSubmit)}
      noValidate
      className="flex flex-col gap-3"
    >
      <Field
        data-invalid={
          form.formState.errors.body || formError ? true : undefined
        }
      >
        <FieldLabel htmlFor="comment-body">Comentário</FieldLabel>
        <Textarea
          id="comment-body"
          className="min-h-28"
          aria-invalid={!!form.formState.errors.body || !!formError}
          {...form.register("body")}
        />
        <FieldError errors={[form.formState.errors.body]}>
          {formError}
        </FieldError>
      </Field>
      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? <Spinner data-icon="inline-start" /> : null}
        Publicar
      </Button>
    </form>
  );
}

function RemoveCommentButton({
  commentId,
  action,
  onDone,
  onRefuse,
}: {
  commentId: number;
  action: (input: {
    commentId: number;
  }) => Promise<ActionResult<{ removed: boolean }>>;
  onDone: () => Promise<void>;
  onRefuse: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  async function handleConfirm() {
    setIsPending(true);
    const result = await action({ commentId });
    setIsPending(false);
    setOpen(false);
    if (!result.success) {
      onRefuse(result.message ?? "Não foi possível cancelar o comentário.");
    }
    await onDone();
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={<Button variant="outline" className="mt-3" />}
      >
        Cancelar comentário
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Cancelar comentário</AlertDialogTitle>
          <AlertDialogDescription>
            O comentário deixará de aparecer para todos.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Desistir</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            onClick={() => void handleConfirm()}
          >
            Confirmar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function StatusControl({
  occurrenceId,
  status,
  action,
  onDone,
}: {
  occurrenceId: number;
  status: OccurrenceStatus;
  action: (input: {
    id: number;
    status: string;
  }) => Promise<ActionResult<{ status: OccurrenceStatus }>>;
  onDone: () => Promise<void>;
}) {
  const [nextStatus, setNextStatus] = useState(status);
  const [isPending, setIsPending] = useState(false);
  const [message, setMessage] = useState<string>();

  useEffect(() => {
    setNextStatus(status);
  }, [status]);

  async function handleUpdate() {
    if (nextStatus === status) return;
    setIsPending(true);
    setMessage(undefined);
    const result = await action({ id: occurrenceId, status: nextStatus });
    setIsPending(false);
    if (!result.success)
      setMessage(result.message ?? "Não foi possível atualizar.");
    await onDone();
  }

  return (
    <section className="flex flex-col gap-3 rounded-[1rem] border border-border bg-card p-4">
      <h2 className="text-base font-semibold">Status</h2>
      <Select
        items={statusItems}
        value={nextStatus}
        onValueChange={(value) =>
          setNextStatus((value as OccurrenceStatus) ?? status)
        }
      >
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {statusItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Button
        type="button"
        className="w-fit"
        disabled={isPending || nextStatus === status}
        onClick={() => void handleUpdate()}
      >
        {isPending ? <Spinner data-icon="inline-start" /> : null}
        Atualizar status
      </Button>
      {message ? <p className="text-sm text-destructive">{message}</p> : null}
    </section>
  );
}

function CancelControl({
  occurrenceId,
  action,
  onDone,
}: {
  occurrenceId: number;
  action: (input: {
    id: number;
  }) => Promise<ActionResult<{ status: OccurrenceStatus }>>;
  onDone: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [message, setMessage] = useState<string>();

  async function handleConfirm() {
    setIsPending(true);
    const result = await action({ id: occurrenceId });
    setIsPending(false);
    setOpen(false);
    if (!result.success)
      setMessage(result.message ?? "Não foi possível cancelar a ocorrência.");
    await onDone();
  }

  return (
    <div className="flex flex-col gap-2">
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger
          render={<Button variant="outline" className="w-fit" />}
        >
          Cancelar ocorrência
        </AlertDialogTrigger>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar ocorrência</AlertDialogTitle>
            <AlertDialogDescription>
              A ocorrência continua visível como Cancelada, não volta a ser
              tratada e não aceita comentário novo.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Desistir</AlertDialogCancel>
            <AlertDialogAction
              disabled={isPending}
              onClick={() => void handleConfirm()}
            >
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {message ? <p className="text-sm text-destructive">{message}</p> : null}
    </div>
  );
}
