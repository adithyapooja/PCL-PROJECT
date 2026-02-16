import { Zap, Search, Bell, LogOut, Briefcase } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';

const Header = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 glow-primary">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">
              Predict<span className="text-primary">AI</span>
            </span>
          </div>
          <span className="hidden sm:inline-block text-xs font-mono text-muted-foreground bg-secondary px-2 py-1 rounded">
            BETA
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1 relative max-w-sm flex-1 mx-8">
          <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search stocks... (e.g. RELIANCE)"
            className="pl-9 bg-secondary border-border/50 text-sm focus:ring-primary/30"
          />
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate('/portfolio')} className="gap-1.5">
                <Briefcase className="h-4 w-4" /> Portfolio
              </Button>
              <button className="relative p-2 rounded-lg hover:bg-secondary transition-colors">
                <Bell className="h-5 w-5 text-muted-foreground" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary animate-pulse" />
              </button>
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
                {user.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <Button variant="ghost" size="icon" onClick={signOut}>
                <LogOut className="h-4 w-4 text-muted-foreground" />
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={() => navigate('/auth')} className="glow-primary">
              Sign In
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
