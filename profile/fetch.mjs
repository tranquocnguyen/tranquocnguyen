import fs from 'node:fs'
const {user}=JSON.parse(fs.readFileSync('profile/config.json'))
const token=process.env.GITHUB_TOKEN
if(!token){console.log('Offline: using saved snapshot');process.exit(0)}
const query=`query($login:String!,$cursor:String){
 user(login:$login){
 followers{totalCount}
 contributionsCollection{
 totalCommitContributions totalPullRequestContributions totalIssueContributions
 contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
 repositories(first:50,after:$cursor,privacy:PUBLIC,ownerAffiliations:[OWNER]){
 totalCount pageInfo{hasNextPage endCursor}
 nodes{isFork stargazerCount languages(first:50,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}
 }}`
let cursor=null,stars=0,langs={},u
do{
 const res=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query,variables:{login:user,cursor}})})
 const body=await res.json()
 if(!res.ok||body.errors||!body.data?.user)throw Error(JSON.stringify(body.errors||res.status))
 u=body.data.user
 for(const r of u.repositories.nodes)if(!r.isFork){
 stars+=r.stargazerCount
 for(const e of r.languages.edges)langs[e.node.name]=(langs[e.node.name]||0)+e.size
 }
 const p=u.repositories.pageInfo
 cursor=p.hasNextPage?p.endCursor:null
}while(cursor)
const c=u.contributionsCollection,cal=c.contributionCalendar
const days=cal.weeks.flatMap(w=>w.contributionDays.map(d=>[d.date,Math.min(4,Math.ceil(Math.log2(1+d.contributionCount)))]))
const stats={Commits:c.totalCommitContributions,PRs:c.totalPullRequestContributions,Issues:c.totalIssueContributions,Stars:stars,Repos:u.repositories.totalCount}
fs.mkdirSync('profile/data',{recursive:true})
fs.writeFileSync('profile/data/github.json',JSON.stringify({days,total:cal.totalContributions,stats,langs,followers:u.followers.totalCount}))
