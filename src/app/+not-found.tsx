import { Redirect } from 'expo-router';

// Вэбийг дурын дэд хавтаснаас (static host) нээхэд замыг таньж чадахгүй тул нүүр рүү буцаана.
export default function NotFound() {
  return <Redirect href="/" />;
}
