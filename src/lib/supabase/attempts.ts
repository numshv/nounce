import { createClient } from "./client";

export interface Attempt{
    id: string;
    user_id: string;
    word: string;
    video_url: string;
    duration_seconds: number | null;
    created_at: string;
    overall_score:
     number | null;
    pronounciation_data: any | null;
    performance_data?: any |null;
}

export async function createAttempt(
    word:string,
    videoUrl: string,
    durationSeconds?: number,    
    performanceData?: any    
): Promise<Attempt | null> {

    const supabase = createClient();

    try{

        const {data: {user}} = await supabase.auth.getUser();
        console.log('createAttempt - user:', user?.id); 
        if(!user) throw new Error('No logged in user');

        const {data, error} = await supabase
            .from('attempts')
            .insert({
                user_id: user.id,
                word: word,
                video_url: videoUrl,
                duration_seconds: durationSeconds,
                performance_data: performanceData,
                overall_score: performanceData?.overallScore || null
            })
            .select()
            .single();
        
        console.log('Insert result:', { data, error }); 

        if(error) throw error;

        return data;

    } catch(error){
        console.log("Error while creating new attempt: ", error);
        return null;
    }
}


export async function getUserAttempts(limit: number = 10): Promise<Attempt[]> {
    
    const supabase= createClient();

    try{

        const {data: {user}} = await supabase.auth.getUser();
        if(!user) throw new Error('No logged in user');

        const{data, error} = await supabase.from('attempts')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', {ascending: false})
            .limit(limit);
        
        if(error) throw error;

        return data || [];

    } catch(error){
        console.log("Error while fetching user attempt: ", error);
        return[];
    }

}

export async function getAttemptById(id:string): Promise<Attempt | null> {
    const supabase= createClient();

    try{
        const {data: {user}} = await supabase.auth.getUser();
        if(!user) throw new Error('No logged in user');

        const {data, error} = await supabase.from('attempts')
            .select('*')
            .eq('user_id', user.id)
            .eq('id', id)
            .single()
        
        if(error) throw error;
        return data;
         
    } catch(error){
        console.log("Error while fetching attempt by id: ", error);
        return null;
    }
    
}

export async function deleteAttempt(id:string): Promise<boolean> {

    const supabase= createClient();

    try{
        const {data: {user}} = await supabase.auth.getUser();
        if(!user) throw new Error('No logged in user');

        const {error} = await supabase.from('attempts')
            .delete()
            .eq('user_id', user.id)
            .eq('id', id)
        
        if(error) throw error;
        return true;
         
    } catch(error){
        console.log("Error while fetching attempt by id: ", error);
        return false;
    }
    

}