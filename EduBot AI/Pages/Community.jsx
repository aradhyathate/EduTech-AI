import React, { useState, useEffect } from "react";
import { User } from "@/entities/User";
import { ForumPost } from "@/entities/ForumPost";
import { ForumReply } from "@/entities/ForumReply";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Plus, MessageSquare, ArrowUp, ThumbsUp } from "lucide-react";
import { format } from "date-fns";

// Mock user check, replace with actual authentication
const useUser = () => {
  const [user, setUser] = useState(null);
  useEffect(() => { User.me().then(setUser).catch(() => setUser(null))}, []);
  return user;
}

export default function Community() {
  const user = useUser();
  const [posts, setPosts] = useState([]);
  const [view, setView] = useState('list'); // 'list', 'post', 'create'
  const [currentPost, setCurrentPost] = useState(null);
  const [replies, setReplies] = useState([]);
  const [newPost, setNewPost] = useState({ title: '', content: '', subject: 'general' });
  const [newReply, setNewReply] = useState('');

  useEffect(() => {
    if (view === 'list') {
      loadPosts();
    }
  }, [view]);

  useEffect(() => {
    if (view === 'post' && currentPost) {
      loadReplies(currentPost.id);
    }
  }, [view, currentPost]);
  
  const loadPosts = async () => {
    const fetchedPosts = await ForumPost.list('-created_date');
    setPosts(fetchedPosts);
  };

  const loadReplies = async (postId) => {
    const fetchedReplies = await ForumReply.filter({ postId }, '-created_date');
    setReplies(fetchedReplies);
  };
  
  const handleCreatePost = async () => {
    if (!user || !newPost.title || !newPost.content) return;
    await ForumPost.create(newPost);
    setNewPost({ title: '', content: '', subject: 'general' });
    setView('list');
  };

  const handleCreateReply = async () => {
    if (!user || !newReply || !currentPost) return;
    await ForumReply.create({ postId: currentPost.id, content: newReply });
    setNewReply('');
    loadReplies(currentPost.id);
  };

  const handleViewPost = (post) => {
    setCurrentPost(post);
    setView('post');
  };
  
  const renderListView = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Community Discussions</h2>
        <Button onClick={() => setView('create')}><Plus className="w-4 h-4 mr-2"/>Ask a Question</Button>
      </div>
      {posts.map(post => (
        <Card key={post.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleViewPost(post)}>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">{post.title}</h3>
              <p className="text-sm text-gray-500">
                Asked by {post.created_by.split('@')[0]} on {format(new Date(post.created_date), 'MMM d, yyyy')}
              </p>
            </div>
            <div className="text-center">
              <div className="font-bold text-xl">{post.upvotes}</div>
              <div className="text-sm text-gray-500">votes</div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderPostView = () => (
    <div>
      <Button variant="outline" onClick={() => setView('list')} className="mb-4">Back to Discussions</Button>
      <Card>
        <CardHeader>
          <CardTitle>{currentPost.title}</CardTitle>
          <p className="text-sm text-gray-500">Asked by {currentPost.created_by.split('@')[0]}</p>
        </CardHeader>
        <CardContent>
          <p>{currentPost.content}</p>
          <hr className="my-6"/>
          <h3 className="text-xl font-bold mb-4">Replies ({replies.length})</h3>
          <div className="space-y-4">
            {replies.map(reply => (
              <div key={reply.id} className="p-4 border rounded-lg">
                <p>{reply.content}</p>
                <p className="text-xs text-gray-500 mt-2">By {reply.created_by.split('@')[0]}</p>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <Textarea value={newReply} onChange={e => setNewReply(e.target.value)} placeholder="Write your reply..."/>
            <Button onClick={handleCreateReply} className="mt-2">Post Reply</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderCreateView = () => (
    <Card>
      <CardHeader><CardTitle>Ask a New Question</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <Input placeholder="Question Title" value={newPost.title} onChange={e => setNewPost({...newPost, title: e.target.value})}/>
        <Textarea placeholder="Describe your question in detail..." value={newPost.content} onChange={e => setNewPost({...newPost, content: e.target.value})} rows={8}/>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={() => setView('list')}>Cancel</Button>
        <Button onClick={handleCreatePost}>Post Question</Button>
      </CardFooter>
    </Card>
  );

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-2xl flex items-center justify-center">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-4xl font-bold gradient-text">Community Forum</h1>
            </div>
            <p className="text-xl text-gray-600 dark:text-gray-300">Learn together, solve together. Ask questions and share your knowledge.</p>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
          {!user ? (
            <div className="text-center p-8 border rounded-lg">
              <h2 className="text-xl font-semibold">Join the conversation!</h2>
              <p className="text-gray-600 my-4">Log in or sign up to ask questions and help other students.</p>
              <Button onClick={() => User.login()}>Login</Button>
            </div>
          ) : view === 'list' ? renderListView() : view === 'post' ? renderPostView() : renderCreateView()}
        </motion.div>
      </div>
    </div>
  );
}