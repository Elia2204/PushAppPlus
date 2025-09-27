'use client';

import { useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useDatabase, useRtdbValue, useMemoFirebase, push, set } from '@/firebase';
import { useUser } from '@/firebase/auth/use-user';
import { ref, serverTimestamp } from 'firebase/database';
import type { Activity, Comment } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { it } from 'date-fns/locale';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Send, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';

function CommentSkeleton() {
    return (
      <div className="flex items-start gap-3">
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    );
}


function CommentItem({ comment }: { comment: Comment }) {
    const timeAgo = comment.createdAt
    ? formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: it })
    : 'Poco fa';

    return (
        <div className="flex items-start gap-3">
            <Avatar className="h-8 w-8 border">
                <AvatarImage src={comment.userAvatar} alt={comment.userName} />
                <AvatarFallback>{comment.userName?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
                <p className="text-sm">
                    <span className="font-semibold text-foreground">{comment.userName}</span>
                    <span className="text-xs text-muted-foreground ml-2">{timeAgo}</span>
                </p>
                <p className="text-sm text-muted-foreground mt-0.5 whitespace-pre-wrap">{comment.text}</p>
            </div>
        </div>
    );
}

export function CommentSheet({ open, onOpenChange, activityId }: { open: boolean, onOpenChange: (open: boolean) => void, activityId: string }) {
  const { user } = useUser();
  const db = useDatabase();
  const { toast } = useToast();
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const commentsRef = useMemoFirebase(() => {
    if (!db || !activityId) return null;
    return ref(db, `activities/${activityId}/comments`);
  }, [db, activityId]);

  const { data: comments, isLoading } = useRtdbValue<{ [key: string]: Comment }>(commentsRef);
  
  const commentsArray: Comment[] = comments 
    ? Object.keys(comments)
        .map(key => ({
            ...(comments[key] as Comment),
            id: key,
        }))
        // This is the fix: only include comments that have a valid, server-set timestamp.
        .filter(comment => typeof comment.createdAt === 'number')
        .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
    : [];


  const handleAddComment = async () => {
    if (!newComment.trim() || !user || !db || !commentsRef) return;
    setIsSubmitting(true);

    const commentData = {
        userId: user.uid,
        userName: user.displayName || 'Utente Anonimo',
        userAvatar: user.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`,
        text: newComment.trim(),
        createdAt: serverTimestamp(),
    };
    
    try {
        const newCommentRef = push(commentsRef);
        await set(newCommentRef, {...commentData, id: newCommentRef.key });
        setNewComment("");
        // No toast needed, the comment will appear
    } catch (error) {
        console.error("Error adding comment:", error);
        toast({ variant: 'destructive', title: "Errore", description: "Impossibile aggiungere il commento."})
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>Commenti</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1 -mx-6 px-6">
            <div className="space-y-6 py-4">
                {isLoading && (
                    <>
                        <CommentSkeleton />
                        <CommentSkeleton />
                        <CommentSkeleton />
                    </>
                )}
                {!isLoading && commentsArray.length === 0 && (
                    <p className="text-center text-muted-foreground pt-8">Nessun commento. Sii il primo a scriverne uno!</p>
                )}
                {commentsArray.map(comment => <CommentItem key={comment.id} comment={comment} />)}
            </div>
        </ScrollArea>
        <SheetFooter className="mt-auto -mx-6 px-6 pt-4 border-t bg-background">
            <div className="flex items-start gap-2 w-full">
                <Avatar className="h-9 w-9 border mt-1">
                    <AvatarImage src={user?.photoURL || undefined} />
                    <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
                <Textarea
                    placeholder="Aggiungi un commento..."
                    className="min-h-0 text-base"
                    rows={1}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleAddComment();
                        }
                    }}
                />
                <Button 
                    size="icon" 
                    className="h-9 w-9 mt-1 shrink-0" 
                    onClick={handleAddComment}
                    disabled={!newComment.trim() || isSubmitting}
                >
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
            </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
